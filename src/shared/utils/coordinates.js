export function normalizeCoordinate(value, min, max, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    throw new Error(`${label} debe estar entre ${min} y ${max}.`);
  }
  return number;
}

export function normalizeCoordinates({ lat, lon }) {
  return {
    lat: normalizeCoordinate(lat, -90, 90, "La latitud"),
    lon: normalizeCoordinate(lon, -180, 180, "La longitud"),
  };
}

export function hemisphereFromLatitude(lat) {
  return Number(lat) >= 0 ? "Norte" : "Sur";
}
