// Geometría del mini Stellarium: rumbos, ángulos, proyección estereográfica
// y conversión entre "hora de pared" de una zona IANA y el instante UTC.
import { getUtcOffsetMinutes, isValidTimeZone } from "./skyTimeEngine";

const RAD = Math.PI / 180;

export const COMPASS_POINTS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];

export const normalizeAzimuth = (az) => ((Number(az) % 360) + 360) % 360;
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** Rumbo de brújula de 8 puntos (en español: O = oeste). */
export function compassFromAzimuth(az) {
  if (!Number.isFinite(Number(az))) return "—";
  return COMPASS_POINTS[Math.round(normalizeAzimuth(az) / 45) % 8];
}

export const formatAngle = (value, digits = 1) => (Number.isFinite(value) ? `${value.toFixed(digits)}°` : "—");

export function formatRa(hours) {
  if (!Number.isFinite(hours)) return "—";
  const total = Math.round(((hours % 24) + 24) % 24 * 60);
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}h ${String(total % 60).padStart(2, "0")}m`;
}

export function formatDec(deg) {
  if (!Number.isFinite(deg)) return "—";
  const sign = deg < 0 ? "−" : "+";
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const m = Math.round((abs - d) * 60);
  return `${sign}${String(m === 60 ? d + 1 : d).padStart(2, "0")}° ${String(m === 60 ? 0 : m).padStart(2, "0")}′`;
}

export const formatMag = (mag) => (Number.isFinite(mag) ? (mag >= 0 ? `+${mag.toFixed(1)}` : `−${Math.abs(mag).toFixed(1)}`) : "—");

/** Vector unitario local: x = este, y = norte, z = cénit. */
export function horizonVector(az, alt) {
  const a = az * RAD;
  const h = alt * RAD;
  return [Math.cos(h) * Math.sin(a), Math.cos(h) * Math.cos(a), Math.sin(h)];
}

/** Distancia angular (grados) entre dos direcciones acimut/altura. */
export function angularDistance(az1, alt1, az2, alt2) {
  const [x1, y1, z1] = horizonVector(az1, alt1);
  const [x2, y2, z2] = horizonVector(az2, alt2);
  return Math.acos(clamp(x1 * x2 + y1 * y2 + z1 * z2, -1, 1)) / RAD;
}

/**
 * Crea una proyección estereográfica centrada en la mira (view.az, view.alt).
 * Devuelve project(az, alt) -> { x, y, visible } en píxeles CSS.
 */
export function createProjection({ az, alt, fov }, width, height) {
  const f = horizonVector(az, alt);
  const a = az * RAD;
  const r = [Math.cos(a), -Math.sin(a), 0]; // derecha de pantalla
  const u = [ // arriba de pantalla = r × f
    r[1] * f[2] - r[2] * f[1],
    r[2] * f[0] - r[0] * f[2],
    r[0] * f[1] - r[1] * f[0],
  ];
  const scale = (width / 2) / (2 * Math.tan((fov * RAD) / 4));
  const cx = width / 2;
  const cy = height / 2;

  const projectVector = (p) => {
    const pz = p[0] * f[0] + p[1] * f[1] + p[2] * f[2];
    if (pz < -0.6) return { x: 0, y: 0, visible: false, depth: pz };
    const k = 2 / (1 + pz);
    const x = cx + k * (p[0] * r[0] + p[1] * r[1] + p[2] * r[2]) * scale;
    const y = cy - k * (p[0] * u[0] + p[1] * u[1] + p[2] * u[2]) * scale;
    const margin = 60;
    return { x, y, depth: pz, visible: x > -margin && x < width + margin && y > -margin && y < height + margin };
  };

  return {
    scale, cx, cy,
    project: (objAz, objAlt) => projectVector(horizonVector(objAz, objAlt)),
    /** Grados por píxel cerca del centro (para arrastrar). */
    degPerPixel: fov / width,
  };
}

/**
 * Convierte "AAAA-MM-DDTHH:mm" interpretado en la zona IANA dada a un Date (UTC).
 * Usa dos pasadas para resolver correctamente los cambios de horario.
 */
export function zonedWallTimeToDate(wallTime, timeZone) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(wallTime || "");
  if (!match) return null;
  const zone = isValidTimeZone(timeZone) ? timeZone : "UTC";
  const [, y, mo, d, h, mi] = match.map(Number);
  const naive = Date.UTC(y, mo - 1, d, h, mi);
  let guess = naive - getUtcOffsetMinutes(new Date(naive), zone) * 60000;
  guess = naive - getUtcOffsetMinutes(new Date(guess), zone) * 60000;
  const date = new Date(guess);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Date -> "AAAA-MM-DDTHH:mm" en la zona IANA (para <input type="datetime-local">). */
export function dateToZonedWallTime(date, timeZone) {
  const zone = isValidTimeZone(timeZone) ? timeZone : "UTC";
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(date)).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** Generador pseudoaleatorio determinista (para el fondo de estrellas tenues). */
export function seededRandom(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
