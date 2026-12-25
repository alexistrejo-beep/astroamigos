import { useCallback, useMemo, useState } from "react";
import { daysInMonth, dayKey, zonedDate, zonedParts } from "../../../shared/time/zonedTime";
import { getMoonRiseSet, getMoonState, getQuarterEvents } from "../services/moonEphemeris";
import { buildMonthCells, shiftMonth } from "../utils/monthGrid";

const nextDay = ({ year, month, day }) => new Date(Date.UTC(year, month - 1, day + 1));

/** Límites [inicio, fin) del día local y/m/d en la zona horaria. */
function dayBounds(cell, timeZone) {
  const n = nextDay(cell);
  return {
    start: zonedDate(cell.year, cell.month, cell.day, 0, timeZone),
    end: zonedDate(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate(), 0, timeZone),
  };
}

const todayIn = (timeZone) => {
  const t = zonedParts(new Date(), timeZone);
  return { year: t.year, month: t.month, day: t.day };
};

/**
 * Calendario lunar de un mes en la zona horaria del observador.
 * Fuente única de verdad: la fecha seleccionada (`selectedDate`). El mes visible es el de esa fecha.
 * status del mes: success | error. Los cálculos son síncronos y rápidos (≈ 31 días).
 */
export function useMoonMonth({ timeZone, lat, lon }) {
  const [selectedDate, setSelectedDate] = useState(() => todayIn(timeZone));
  const view = useMemo(() => ({ year: selectedDate.year, month: selectedDate.month }), [selectedDate.year, selectedDate.month]);

  const month = useMemo(() => {
    try {
      const cells = buildMonthCells(view.year, view.month);
      const firstCell = cells.find(Boolean);
      const lastCell = cells[cells.length - 1];
      const events = getQuarterEvents(dayBounds(firstCell, timeZone).start, dayBounds(lastCell, timeZone).end);

      const days = cells.map((cell) => {
        if (!cell) return null;
        const { start, end } = dayBounds(cell, timeZone);
        const noon = zonedDate(cell.year, cell.month, cell.day, 12, timeZone);
        const event = events.find((e) => e.date >= start && e.date < end) ?? null;
        return { ...cell, start, end, noon, state: getMoonState(noon), event };
      });
      return { status: "success", days, error: null };
    } catch (err) {
      return { status: "error", days: [], error: err?.message ?? "Error desconocido en el cálculo." };
    }
  }, [view, timeZone]);

  const today = todayIn(timeZone);
  const todayKey = dayKey(today.year, today.month, today.day);
  const selected = month.days.find((d) => d?.day === selectedDate.day) ?? null;
  const isToday = selected?.key === todayKey;

  // Salida/puesta solo para el día seleccionado y solo si hay coordenadas
  const riseSet = useMemo(() => {
    if (!selected || lat == null || lon == null) return { status: "empty", rise: null, set: null };
    try {
      return { status: "success", ...getMoonRiseSet(lat, lon, selected.start, selected.end) };
    } catch {
      return { status: "error", rise: null, set: null };
    }
  }, [selected, lat, lon]);

  /** Seleccionar un día por su clave "YYYY-MM-DD". */
  const select = useCallback((key) => {
    const [year, month, day] = key.split("-").map(Number);
    setSelectedDate({ year, month, day });
  }, []);

  /** Avanzar/retroceder días (cruza de mes y de año si hace falta). */
  const stepDay = useCallback((delta) => {
    setSelectedDate((s) => {
      const d = new Date(Date.UTC(s.year, s.month - 1, s.day + delta));
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
    });
  }, []);

  /** Cambiar de mes conservando el número de día (ajustado si el mes es más corto). */
  const goTo = useCallback((deltaMonths) => {
    setSelectedDate((s) => {
      const m = shiftMonth(s, deltaMonths);
      return { ...m, day: Math.min(s.day, daysInMonth(m.year, m.month)) };
    });
  }, []);

  const goToday = useCallback(() => setSelectedDate(todayIn(timeZone)), [timeZone]);

  return { view, month, todayKey, selectedDate, selected, isToday, riseSet, select, stepDay, goTo, goToday };
}
