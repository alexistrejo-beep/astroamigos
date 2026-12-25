import { useMemo } from "react";
import { EVENT_KINDS, computeAstroEvents } from "../../../shared/astronomy/astroEvents";
import { ASTRONOMICAL_EVENTS } from "../data/astronomicalEvents";

const SAME_EVENT_MS = 3 * 86400000;

/** Convierte un evento del motor al formato de Mi cielo (categoría en texto, hemisferios, visibilidad local). */
function toMySkyEvent(event) {
  const visibility = event.local?.visible === false ? "No visible desde tu ubicación"
    : event.local?.visible ? "Visible desde tu ubicación"
      : event.favored === "norte" ? "Mejor desde latitudes norte"
        : event.favored === "sur" ? "Mejor desde latitudes sur" : "Todos";
  return { ...event, category: EVENT_KINDS[event.kind], hemispheres: ["Norte", "Sur"], visibility };
}

/**
 * Próximos eventos astronómicos no lunares para la ubicación activa.
 * Se recalcula al cambiar de ubicación o de día (no en cada tic del reloj).
 * @returns {{ status: "success"|"error", events: object[], error: string }}
 */
export function useAstroEvents(location, now = new Date()) {
  const dayBucket = Math.floor(new Date(now).getTime() / 86400000);
  return useMemo(() => {
    try {
      const from = new Date(dayBucket * 86400000);
      const computed = computeAstroEvents({ from, days: 400, location }).map(toMySkyEvent);
      const curated = ASTRONOMICAL_EVENTS.filter((item) => !computed.some((event) =>
        event.category === item.category && Math.abs(new Date(event.date) - new Date(item.date)) < SAME_EVENT_MS));
      return { status: "success", events: [...computed, ...curated], error: "" };
    } catch (error) {
      return { status: "error", events: ASTRONOMICAL_EVENTS, error: error?.message || "No se pudieron calcular los eventos." };
    }
  }, [location?.lat, location?.lon, dayBucket]); // eslint-disable-line react-hooks/exhaustive-deps
}
