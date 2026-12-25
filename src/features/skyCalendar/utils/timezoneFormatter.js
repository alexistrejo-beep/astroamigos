export function isValidTimeZone(timeZone) {
  try { new Intl.DateTimeFormat("es", { timeZone }).format(new Date()); return true; } catch { return false; }
}

export function formatEventDate(date, timeZone) {
  return new Intl.DateTimeFormat("es", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function formatEventTime(date, timeZone) {
  return new Intl.DateTimeFormat("es", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatEventDateTime(date, timeZone) {
  return `${formatEventDate(date, timeZone)} · ${formatEventTime(date, timeZone)}`;
}
