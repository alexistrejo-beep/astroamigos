export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const wrap360 = (a) => ((a % 360) + 360) % 360;
/** Diferencia angular a − b en el rango [−180, 180). */
export const angleDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
export const toRad = (d) => (d * Math.PI) / 180;

export const COMPASS_POINTS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
const COMPASS_NAMES = ["Norte", "Noreste", "Este", "Sureste", "Sur", "Suroeste", "Oeste", "Noroeste"];

export const directionIndex = (az) => Math.round(wrap360(az) / 45) % 8;
export const directionLabel = (az) => COMPASS_POINTS[directionIndex(az)];
export const directionName = (az) => COMPASS_NAMES[directionIndex(az)];

export function altitudeText(alt) {
  if (alt < 15) return "muy cerca del horizonte";
  if (alt < 35) return "a baja altura";
  if (alt < 60) return "a media altura";
  return "alto en el cielo";
}

/** Píxeles por grado: el lado mayor del visor abarca `fov` grados. */
export const pixelsPerDegree = (camera, viewport) => Math.max(viewport.w, viewport.h) / camera.fov;

/** Proyección equirrectangular simple (acimut → x, altura → y). */
export function project(az, alt, camera, viewport, ppd = pixelsPerDegree(camera, viewport)) {
  const dx = angleDiff(az, camera.yaw);
  return {
    x: viewport.w / 2 + dx * ppd,
    y: viewport.h / 2 - (alt - camera.pitch) * ppd,
  };
}

export const isOnScreen = ({ x, y }, viewport, margin = 60) =>
  x > -margin && x < viewport.w + margin && y > -margin && y < viewport.h + margin;

export const objectPixelSize = (obj, ppd, scale = 1) => clamp(obj.sizeDeg * ppd * scale, 12, 240);

/** Devuelve el objeto más cercano al centro del visor si cae dentro de la mira. */
export function findObjectInReticle(objects, camera, viewport, reticleRadius, sizeScale = 1) {
  const ppd = pixelsPerDegree(camera, viewport);
  const cx = viewport.w / 2;
  const cy = viewport.h / 2;
  let best = null;
  for (const obj of objects) {
    const p = project(obj.az, obj.alt, camera, viewport, ppd);
    const dist = Math.hypot(p.x - cx, p.y - cy);
    const reach = reticleRadius + objectPixelSize(obj, ppd, sizeScale) * 0.35;
    if (dist <= reach && (!best || dist < best.dist)) best = { obj, dist };
  }
  return best?.obj ?? null;
}
