// Geometría pura de la fase lunar (sin React). La usan MoonGlyph y AnimatedMoonPhase.

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const wrap01 = (v) => ((v % 1) + 1) % 1;

/** Fase 0–1 (0 = nueva, 0,25 = cuarto creciente, 0,5 = llena, 0,75 = cuarto menguante) a partir del ángulo 0–360°. */
export const phaseFromAngle = (angle) => wrap01(angle / 360);

/** Iluminación geométrica aproximada para una fase 0–1 (sirve para interpolar la forma). */
export const illuminationFromPhase = (phase) => (1 - Math.cos(2 * Math.PI * phase)) / 2;

/** Diferencia más corta entre dos fases en el círculo (−0,5 … 0,5). */
export const shortestPhaseDelta = (from, to) => {
  const d = wrap01(to - from);
  return d > 0.5 ? d - 1 : d;
};

/**
 * Trazo SVG de la parte iluminada: semicírculo del lado iluminado + elipse del terminador.
 * `litRight`: true si la luz está a la derecha (creciente vista desde el hemisferio norte).
 */
export function phasePath(illumination, litRight, cx, cy, r) {
  const k = clamp01(illumination);
  const rx = r * Math.abs(2 * k - 1);
  const top = `${cx} ${cy - r}`;
  const bottom = `${cx} ${cy + r}`;
  const outer = litRight ? 1 : 0;
  const inner = litRight ? (k < 0.5 ? 0 : 1) : (k < 0.5 ? 1 : 0);
  return `M ${top} A ${r} ${r} 0 0 ${outer} ${bottom} A ${rx} ${r} 0 0 ${inner} ${top} Z`;
}
