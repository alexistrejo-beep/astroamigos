// Utilidades de fecha/hora en una zona horaria IANA concreta (sin dependencias).
// Los meses van de 1 a 12 en todas estas funciones.

const partsFormatters = new Map();
function partsFormatter(timeZone) {
  if (!partsFormatters.has(timeZone)) {
    partsFormatters.set(timeZone, new Intl.DateTimeFormat("en-US", {
      timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
    }));
  }
  return partsFormatters.get(timeZone);
}

export const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export function isValidTimeZone(timeZone) {
  try { new Intl.DateTimeFormat("en-US", { timeZone }); return true; } catch { return false; }
}

/** Año, mes, día, hora… de un instante visto en `timeZone`. */
export function zonedParts(date, timeZone) {
  const p = {};
  for (const { type, value } of partsFormatter(timeZone).formatToParts(date)) p[type] = value;
  return { year: +p.year, month: +p.month, day: +p.day, hour: +p.hour % 24, minute: +p.minute, second: +p.second };
}

/** Desfase (ms) de la zona respecto a UTC en ese instante (incluye horario de verano). */
function offsetMs(date, timeZone) {
  const p = zonedParts(date, timeZone);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(date.getTime() / 1000) * 1000;
}

/** Instante UTC que corresponde a la hora local y/m/d h:00 en `timeZone`. */
export function zonedDate(year, month, day, hour, timeZone) {
  const guess = Date.UTC(year, month - 1, day, hour);
  const first = guess - offsetMs(new Date(guess), timeZone);
  return new Date(guess - offsetMs(new Date(first), timeZone));
}

export const dayKey = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
export const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
/** 0 = lunes … 6 = domingo, para una fecha de calendario (independiente de la zona). */
export const weekdayMondayFirst = (year, month, day) => (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;

export const formatInZone = (date, timeZone, options) => new Intl.DateTimeFormat("es", { timeZone, ...options }).format(date);
export const formatTime = (date, timeZone) => formatInZone(date, timeZone, { hour: "2-digit", minute: "2-digit" });
export const formatDayMonth = (date, timeZone) => formatInZone(date, timeZone, { weekday: "short", day: "numeric", month: "short" });

/** Nombre legible de la fecha de calendario y/m/d (no depende de la zona). */
export const formatCalendarDate = (year, month, day, options = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat("es", { timeZone: "UTC", ...options }).format(new Date(Date.UTC(year, month - 1, day, 12)));
