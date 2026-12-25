import { useCallback, useEffect, useState } from "react";
import { browserTimeZone } from "../../time/zonedTime";
import { getCity } from "../data/cities";
import { loadLocation, saveLocation } from "../services/locationStorage";

const round2 = (n) => Math.round(n * 100) / 100;
export const defaultLocation = () => ({ source: "default", name: "Zona horaria del navegador", lat: null, lon: null, timeZone: browserTimeZone() });

/**
 * Ubicación del observador: por GPS (con permiso), por ciudad elegida o solo la zona horaria del navegador.
 * status: idle | locating | success | error
 */
export function useObserverLocation() {
  const [location, setLocation] = useState(() => loadLocation() ?? defaultLocation());
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);

  useEffect(() => { saveLocation(location); }, [location]);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setError("Tu navegador no permite geolocalización. Elige una ciudad de la lista.");
      return;
    }
    setStatus("locating");
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ source: "gps", name: "Mi ubicación", lat: round2(pos.coords.latitude), lon: round2(pos.coords.longitude), timeZone: browserTimeZone() });
        setStatus("success");
      },
      (err) => {
        setStatus("error");
        setError(err.code === 1 ? "Permiso de ubicación denegado. Puedes elegir una ciudad de la lista." : "No se pudo obtener tu ubicación. Elige una ciudad de la lista.");
      },
      { timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  }, []);

  const chooseCity = useCallback((id) => {
    const city = getCity(id);
    if (!city) return;
    setLocation({ source: "city", cityId: city.id, name: `${city.name}, ${city.country}`, lat: city.lat, lon: city.lon, timeZone: city.timeZone });
    setStatus("success");
    setError(null);
  }, []);

  const reset = useCallback(() => { setLocation(defaultLocation()); setStatus("idle"); setError(null); }, []);

  return { location, hasCoords: location.lat !== null, status, error, locate, chooseCity, reset };
}
