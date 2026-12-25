import { isValidTimeZone } from "../../time/zonedTime";

const KEY = "astroamigos.location.v1";

export function loadLocation() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const loc = JSON.parse(raw);
    const coordsOk = (loc.lat === null && loc.lon === null) || (Math.abs(loc.lat) <= 90 && Math.abs(loc.lon) <= 180);
    return loc && typeof loc.name === "string" && coordsOk && isValidTimeZone(loc.timeZone) ? loc : null;
  } catch {
    return null;
  }
}

export function saveLocation(location) {
  try { window.localStorage.setItem(KEY, JSON.stringify(location)); } catch { /* sin almacenamiento: se usa solo en memoria */ }
}
