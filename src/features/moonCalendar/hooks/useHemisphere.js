import { useEffect, useState } from "react";

const KEY = "astroamigos.moon.hemisphere";
const read = () => { try { return window.localStorage.getItem(KEY); } catch { return null; } };

/**
 * Hemisferio para dibujar la Luna. Con coordenadas se deduce de la latitud;
 * el usuario puede forzarlo manualmente (se recuerda en el navegador).
 */
export function useHemisphere(lat) {
  const [manual, setManual] = useState(() => (["north", "south"].includes(read()) ? read() : null));
  useEffect(() => {
    try { manual ? window.localStorage.setItem(KEY, manual) : window.localStorage.removeItem(KEY); } catch { /* ignorar */ }
  }, [manual]);

  const auto = lat === null ? null : lat < 0 ? "south" : "north";
  return {
    hemisphere: manual ?? auto ?? "north",
    source: manual ? "manual" : auto ? "location" : "default",
    setHemisphere: setManual,
    clearManual: () => setManual(null),
  };
}
