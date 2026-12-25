export function resolveTimeZone(requested) {
  for (const candidate of [requested, Intl.DateTimeFormat().resolvedOptions().timeZone, "America/Argentina/Buenos_Aires"]) {
    if (!candidate) continue;
    try {
      new Intl.DateTimeFormat("es-AR", { timeZone: candidate });
      return candidate;
    } catch {
      // Try the next fallback.
    }
  }
  return "UTC";
}

export function formatExactDate(date, timeZone) {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: resolveTimeZone(timeZone),
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatCompactDate(date, timeZone) {
  const zone = resolveTimeZone(timeZone);
  const weekday = new Intl.DateTimeFormat("es-AR", { timeZone: zone, weekday: "long" }).format(date);
  const day = new Intl.DateTimeFormat("es-AR", { timeZone: zone, day: "numeric" }).format(date);
  const month = new Intl.DateTimeFormat("es-AR", { timeZone: zone, month: "2-digit" }).format(date);
  return `${weekday} ${day} del ${month}`;
}

export function formatTime(date, timeZone) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: resolveTimeZone(timeZone),
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDuration(minutes) {
  if (!Number.isFinite(minutes) || minutes < 0) return "—";
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}
