import { useCallback, useMemo, useState } from "react";
import { dateToZonedWallTime, zonedWallTimeToDate } from "../utils/skyCoordinates";

// En vivo, el cielo se recalcula cada 15 s (suficiente: 15 s ≈ 0,06° de rotación).
const LIVE_STEP_MS = 15 * 1000;

/**
 * Fecha/hora activa del mini Stellarium: "en vivo" (sigue el reloj de useMySky)
 * o "manual" (una fecha elegida, p. ej. desde el calendario de eventos).
 * Todo instante se guarda como Date (UTC); la zona IANA sólo se usa para mostrar/editar.
 */
export function useSkyTime({ clock, timeZone }) {
  const [manualDate, setManualDate] = useState(null);
  const isLive = manualDate === null;
  const liveTick = Math.floor(new Date(clock ?? Date.now()).getTime() / LIVE_STEP_MS);

  const date = useMemo(
    () => (isLive ? new Date(liveTick * LIVE_STEP_MS) : manualDate),
    [isLive, liveTick, manualDate],
  );

  const setDate = useCallback((value) => {
    const next = value instanceof Date ? value : new Date(value);
    if (!Number.isNaN(next.getTime())) setManualDate(next);
  }, []);

  const setFromWallTime = useCallback((wallTime) => {
    const next = zonedWallTimeToDate(wallTime, timeZone);
    if (next) setManualDate(next);
  }, [timeZone]);

  const shiftMinutes = useCallback((minutes) => {
    setManualDate((current) => new Date((current ?? new Date()).getTime() + minutes * 60000));
  }, []);

  const goLive = useCallback(() => setManualDate(null), []);

  return {
    date,
    isLive,
    mode: isLive ? "live" : "manual",
    wallTime: dateToZonedWallTime(date, timeZone),
    setDate,
    setFromWallTime,
    shiftMinutes,
    goLive,
  };
}
