export const POSADAS_FALLBACK_TIME_ZONE = "America/Argentina/Buenos_Aires";

export function resolveMoonTimeZone(timeZone) {
  for (const candidate of [timeZone, Intl.DateTimeFormat().resolvedOptions().timeZone, POSADAS_FALLBACK_TIME_ZONE]) {
    if (!candidate) continue;
    try {
      new Intl.DateTimeFormat("es-AR", { timeZone: candidate });
      return candidate;
    } catch {
      // Try the next supported fallback.
    }
  }
  return "UTC";
}

export function formatCalendarDate(year, month, day, includeYear = true) {
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(includeYear ? { year: "numeric" } : {}),
  }).format(date);
}

export function formatCompactCalendarDate(year, month, day) {
  const date = new Intl.DateTimeFormat("es-AR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
  return `${date} del ${String(month).padStart(2, "0")}`;
}

export function formatInstantInZone(date, timeZone, includeDate = false) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: resolveMoonTimeZone(timeZone),
    ...(includeDate
      ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
      : { hour: "2-digit", minute: "2-digit" }),
  }).format(date);
}

export function formatDuration(minutes) {
  if (!Number.isFinite(minutes) || minutes < 0) return "—";
  const hours = Math.floor(minutes / 60);
  const remainder = Math.round(minutes % 60);
  return remainder ? `${hours} h ${remainder} min` : `${hours} h`;
}
