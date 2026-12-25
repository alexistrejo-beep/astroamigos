const KEY = "astroamigos-moon-location";

export function loadMoonLocation() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    return value && typeof value.lat === "number" && typeof value.lon === "number" ? value : null;
  } catch {
    return null;
  }
}

export function saveMoonLocation(location) {
  localStorage.setItem(KEY, JSON.stringify(location));
}
