import { useCallback, useEffect, useState } from "react";
import { browserTimeZone } from "../../../shared/time/zonedTime";
import { MOON_CITIES, POSADAS } from "../data/locations";
import { loadMoonLocation, saveMoonLocation } from "../services/locationStorage";

export function useMoonLocation() {
  const [location, setLocation] = useState(() => loadMoonLocation() ?? POSADAS);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);

  useEffect(() => saveMoonLocation(location), [location]);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setError("Tu navegador no permite geolocalización. Se mantiene Posadas como ubicación.");
      return;
    }
    setStatus("loading");
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          source: "gps",
          name: "Mi ubicación",
          lat: Math.round(position.coords.latitude * 100) / 100,
          lon: Math.round(position.coords.longitude * 100) / 100,
          timeZone: browserTimeZone(),
        });
        setStatus("success");
      },
      (geoError) => {
        setLocation(POSADAS);
        setStatus("error");
        setError(geoError.code === 1
          ? "Permiso denegado. Se usa Posadas, Misiones."
          : "No se pudo obtener la ubicación. Se usa Posadas, Misiones.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }, []);

  const chooseCity = useCallback((id) => {
    const city = MOON_CITIES.find((item) => item.id === id);
    if (!city) return;
    setLocation({ ...city, source: "city" });
    setStatus("success");
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setLocation(POSADAS);
    setStatus("idle");
    setError(null);
  }, []);

  return { location, hasCoords: true, status, error, locate, chooseCity, reset };
}
