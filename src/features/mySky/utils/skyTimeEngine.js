export function toIsoUtc(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Fecha inválida");
  return date.toISOString();
}

export function isValidTimeZone(timeZone) {
  if (!timeZone) return false;
  try { new Intl.DateTimeFormat("es-AR", { timeZone }).format(new Date()); return true; }
  catch { return false; }
}

export function formatInZone(value, timeZone) {
  if (!isValidTimeZone(timeZone)) timeZone = "UTC";
  const date = new Date(value);
  const local = new Intl.DateTimeFormat("es-AR", {
    timeZone, dateStyle: "full", timeStyle: "medium",
  }).format(date);
  const parts = new Intl.DateTimeFormat("es-AR", { timeZone, hour: "numeric", hourCycle: "h23" }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  return { isoUtc: toIsoUtc(date), local, hour, offset: getUtcOffset(date, timeZone) };
}

export function getUtcOffset(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, timeZoneName: "longOffset",
  }).formatToParts(date);
  const name = parts.find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  const match = name.match(/GMT([+-])(\d{1,2})(?:[:](\d{2}))?/);
  if (!match) return "UTC+0";
  const sign = match[1] === "-" ? "-" : "+";
  const hours = Number(match[2]);
  const minutes = match[3] ? Number(match[3]) : 0;
  return `UTC${sign}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function getSkyState(hour) {
  if (hour >= 8 && hour < 17) return "día";
  if ((hour >= 5 && hour < 8) || (hour >= 17 && hour < 20)) {
    return hour < 8 ? "crepúsculo matutino" : "crepúsculo vespertino";
  }
  return "noche de observación";
}

export function sortEventsByTime(events) {
  return [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function getUtcOffsetMinutes(date, timeZone) {
  const local = formatInZone(date, timeZone);
  const match = local.offset.match(/UTC([+-])(\d{2}):(\d{2})/);
  if (!match) return 0;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3]));
}

export function observationWindow(date, timeZone) {
  const local = formatInZone(date, timeZone);
  const atNight = ["noche de observación", "crepúsculo vespertino"].includes(getSkyState(local.hour));
  return {
    state: getSkyState(local.hour),
    start: atNight ? "Después del crepúsculo vespertino" : "Durante la próxima noche",
    end: atNight ? "Antes del amanecer" : "Al finalizar el día",
  };
}

export function upcomingEvents(events, now = new Date()) {
  const instant = now instanceof Date ? now.getTime() : new Date(now).getTime();
  return sortEventsByTime(events).filter((event) => new Date(event.date).getTime() >= instant);
}
