import { daysInMonth, dayKey, weekdayMondayFirst } from "../../../shared/time/zonedTime";

export const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

/** Celdas del mes (con huecos iniciales `null`) empezando la semana en lunes. */
export function buildMonthCells(year, month) {
  const lead = weekdayMondayFirst(year, month, 1);
  const cells = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= daysInMonth(year, month); d++) cells.push({ year, month, day: d, key: dayKey(year, month, d) });
  return cells;
}

export function shiftMonth({ year, month }, delta) {
  const idx = year * 12 + (month - 1) + delta;
  return { year: Math.floor(idx / 12), month: (idx % 12) + 1 };
}
