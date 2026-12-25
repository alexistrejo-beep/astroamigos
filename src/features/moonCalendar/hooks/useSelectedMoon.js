import { useMemo } from "react";
import { getMoonState, getNextQuarters } from "../services/moonEphemeris";
import { phaseFromAngle } from "../utils/moonGeometry";
import { dayPhaseName, phaseNameFromAngle } from "../utils/phaseNames";

/**
 * Datos de la Luna para la fecha seleccionada en el calendario.
 * - Si el día elegido es hoy: se calcula para el instante actual (`now`).
 * - Si es otro día: a mediodía local, igual que la cuadrícula.
 * Devuelve phase (0–1), illumination (0–1), phaseName y el estado completo.
 * status: empty | success | error
 */
export function useSelectedMoon({ day, isToday, now }) {
  const instant = day ? (isToday ? now : day.noon) : null;
  const instantMs = instant?.getTime();

  return useMemo(() => {
    if (!day) return { status: "empty" };
    try {
      const state = getMoonState(instant);
      return {
        status: "success",
        mode: isToday ? "now" : "noon",
        instant,
        state,
        event: day.event,
        phase: phaseFromAngle(state.phaseAngle),
        illumination: state.illumination,
        phaseName: isToday ? phaseNameFromAngle(state.phaseAngle) : dayPhaseName(state, day.event),
        nextQuarters: getNextQuarters(instant, 4),
      };
    } catch (err) {
      return { status: "error", error: err?.message ?? "Error en el cálculo de la fase." };
    }
    // `instant` se reduce a milisegundos para no recalcular con cada nuevo objeto Date
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day?.key, day?.event, isToday, instantMs]);
}
