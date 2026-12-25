import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PRECONFIGURED_LOCATIONS } from "../data/locations";
import { getRightNowSnapshot } from "../services/mySkyService";
import { isValidTimeZone } from "../utils/skyTimeEngine";
import { normalizeCoordinates } from "../../../shared/utils/coordinates";

const STORAGE_KEY = "astroamigos:mySkyLocations";
const SELECTED_KEY = "astroamigos:mySkySelected";
const HEMISPHERE_KEY = "astroamigos:mySkyHemisphere";
const SNAPSHOT_REFRESH_MS = 10 * 60 * 1000;

function readHemisphereOverrides() {
  try { return JSON.parse(localStorage.getItem(HEMISPHERE_KEY) || "{}") || {}; }
  catch { return {}; }
}

function loadLocations() {
  try {
    const custom = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return [...PRECONFIGURED_LOCATIONS, ...custom.filter((item) => item.name && isValidTimeZone(item.timeZone))];
  } catch { return PRECONFIGURED_LOCATIONS; }
}

export function useMySky() {
  const [locations, setLocations] = useState(loadLocations);
  const [locationId, setLocationId] = useState(() => localStorage.getItem(SELECTED_KEY) || "posadas");
  const [hemisphere, setHemisphere] = useState("Sur");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [snapshot, setSnapshot] = useState(null);
  const [now, setNow] = useState(new Date());
  const abortRef = useRef(null);

  const location = useMemo(
    () => locations.find((item) => item.id === locationId) || locations[0],
    [locations, locationId],
  );

  // Reloj vivo (cada segundo) separado del "snapshot" del cielo, que se renueva cada 10 min.
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    // El hemisferio elegido a mano se recuerda por ubicación; si no hay, se deduce de la latitud.
    const saved = readHemisphereOverrides()[location?.id];
    setHemisphere(saved || location?.hemisphere || (location?.lat >= 0 ? "Norte" : "Sur"));
  }, [location]);

  const chooseHemisphere = useCallback((value) => {
    setHemisphere(value);
    if (!location?.id) return;
    try {
      localStorage.setItem(HEMISPHERE_KEY, JSON.stringify({ ...readHemisphereOverrides(), [location.id]: value }));
    } catch { /* almacenamiento lleno o bloqueado: se mantiene sólo en memoria */ }
  }, [location]);

  useEffect(() => {
    try { localStorage.setItem(SELECTED_KEY, locationId); } catch { /* sin persistencia */ }
  }, [locationId]);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus("loading");
    setError("");
    const current = new Date();
    setNow(current);
    try {
      if (!location) throw new Error("No hay ubicaciones disponibles.");
      const result = await getRightNowSnapshot({ now: current, location, hemisphere, signal: controller.signal });
      if (controller.signal.aborted) return;
      setSnapshot(result);
      setStatus("success");
    } catch (requestError) {
      if (requestError.name === "AbortError") return;
      setError(requestError.message || "No se pudo actualizar el cielo.");
      setStatus("error");
    }
  }, [location, hemisphere]);

  useEffect(() => { refresh(); }, [refresh]);

  // Renovación automática: el estado del cielo (día/crepúsculo/noche) cambia con el tiempo.
  useEffect(() => {
    const id = window.setInterval(() => { refresh(); }, SNAPSHOT_REFRESH_MS);
    return () => window.clearInterval(id);
  }, [refresh]);

  const addLocation = (locationInput) => {
    if (!locationInput.name?.trim()) throw new Error("Revisá el nombre de la ubicación.");
    const { lat, lon } = normalizeCoordinates(locationInput);
    if (!isValidTimeZone(locationInput.timeZone)) throw new Error("La zona horaria IANA no es válida.");
    if (locations.some((item) => item.name.trim().toLowerCase() === locationInput.name.trim().toLowerCase())) {
      throw new Error("Ya existe una ubicación con ese nombre.");
    }
    const custom = locations.filter((item) => !PRECONFIGURED_LOCATIONS.some((base) => base.id === item.id));
    const next = {
      id: `custom-${Date.now()}`,
      name: locationInput.name.trim(),
      lat,
      lon,
      timeZone: locationInput.timeZone.trim(),
      hemisphere: locationInput.hemisphere,
      createdAt: new Date().toISOString(), // siempre en UTC (ISO 8601)
    };
    const nextCustom = [...custom, next];
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom)); }
    catch { throw new Error("No se pudo guardar la ubicación en este navegador (almacenamiento lleno o bloqueado)."); }
    setLocations([...PRECONFIGURED_LOCATIONS, ...nextCustom]);
    setLocationId(next.id);
  };

  /** Quita una ubicación propia (las preconfiguradas, como Posadas, no se borran). */
  const removeLocation = (id) => {
    if (PRECONFIGURED_LOCATIONS.some((base) => base.id === id)) return;
    const nextCustom = locations.filter((item) => item.id !== id && !PRECONFIGURED_LOCATIONS.some((base) => base.id === item.id));
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom)); } catch { /* sin persistencia */ }
    setLocations([...PRECONFIGURED_LOCATIONS, ...nextCustom]);
    if (locationId === id) setLocationId("posadas");
  };

  /** Agrega la ubicación del dispositivo (GPS) con la zona horaria del navegador; si falla, se queda en Posadas. */
  const [geoStatus, setGeoStatus] = useState({ state: "idle", message: "" });
  const locateMe = () => {
    if (!("geolocation" in navigator)) {
      setGeoStatus({ state: "error", message: "Este navegador no permite geolocalización. Seguís en la ubicación elegida." });
      return;
    }
    setGeoStatus({ state: "loading", message: "Buscando tu ubicación…" });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        try {
          let timeZone = "America/Argentina/Buenos_Aires";
          try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || timeZone; } catch { /* zona por defecto */ }
          const lat = Math.round(position.coords.latitude * 100) / 100;
          const lon = Math.round(position.coords.longitude * 100) / 100;
          const existing = locations.find((item) => Math.abs(item.lat - lat) < 0.05 && Math.abs(item.lon - lon) < 0.05);
          if (existing) setLocationId(existing.id);
          else addLocation({ name: `Mi ubicación (${lat.toFixed(2)}, ${lon.toFixed(2)})`, lat, lon, timeZone, hemisphere: lat >= 0 ? "Norte" : "Sur" });
          setGeoStatus({ state: "success", message: "Ubicación actual agregada." });
        } catch (geoError) {
          setGeoStatus({ state: "error", message: geoError.message });
        }
      },
      (geoError) => setGeoStatus({ state: "error", message: geoError.code === 1 ? "Permiso denegado: seguís en la ubicación elegida (Posadas por defecto)." : "No se pudo obtener la ubicación." }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  };

  return { locations, location, locationId, setLocationId, hemisphere, setHemisphere: chooseHemisphere, addLocation, removeLocation, locateMe, geoStatus, now, clock, snapshot, status, error, refresh };
}
