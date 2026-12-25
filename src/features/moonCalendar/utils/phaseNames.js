export const QUARTER_NAMES = ["Luna nueva", "Cuarto creciente", "Luna llena", "Cuarto menguante"];

/** Nombre de la fase intermedia según el ángulo de fase (0–360°). */
export function phaseNameFromAngle(angle) {
  if (angle < 90) return "Creciente";
  if (angle < 180) return "Gibosa creciente";
  if (angle < 270) return "Gibosa menguante";
  return "Menguante";
}

/** Si hay una fase principal ese día, manda su nombre; si no, la fase intermedia. */
export const dayPhaseName = (state, event) => (event ? QUARTER_NAMES[event.quarter] : phaseNameFromAngle(state.phaseAngle));

export const formatPercent = (fraction) => `${Math.round(fraction * 100)} %`;
export const formatKm = (km) => `${Math.round(km).toLocaleString("es")} km`;

const oneDecimal = new Intl.NumberFormat("es", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const formatDays = (days) => (days === null ? "—" : `${oneDecimal.format(days)} días`);
export const formatDegrees = (deg) => `${oneDecimal.format(deg)}°`;
