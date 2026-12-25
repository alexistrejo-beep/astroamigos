// Motor "Qué hay ahora en mi cielo": funciones puras sobre efemérides reales.
// Todo instante entra y sale como Date (UTC); la zona IANA sólo se usa al mostrar.
import { Body, Equator, Horizon, Observer, SearchAltitude } from "astronomy-engine";
import { computeSkyScene, skyPhaseFromSun } from "../services/skyEphemeris";
import { angularDistance, compassFromAzimuth } from "./skyCoordinates";

const DAY_MS = 86400000;
export const ASTRO_TWILIGHT = -18; // el cielo está completamente oscuro con el Sol 18° bajo el horizonte
const SUNRISE_ALT = -0.833;        // refracción + semidiámetro solar

function observerFor(location) {
  const lat = Number(location?.lat);
  const lon = Number(location?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("La ubicación no tiene coordenadas válidas.");
  return new Observer(lat, lon, 0);
}

const asDate = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Fecha inválida.");
  return date;
};

/** Altura del Sol (grados) en una ubicación e instante. */
export function sunAltitudeAt(date, location) {
  const instant = asDate(date);
  const observer = observerFor(location);
  const eq = Equator(Body.Sun, instant, observer, true, true);
  return Horizon(instant, observer, eq.ra, eq.dec, "normal").altitude;
}

/** Próximo cruce del Sol por una altura. direction +1 = subiendo (amanecer), −1 = bajando (atardecer). */
function nextSunCrossing(observer, direction, from, altitude, limitDays = 2) {
  try {
    return SearchAltitude(Body.Sun, observer, direction, from, limitDays, altitude)?.date ?? null;
  } catch {
    return null;
  }
}

/**
 * Ventana de observación con cielo oscuro (fin del crepúsculo astronómico → comienzo del siguiente).
 * Si ya es de noche cerrada, la ventana empieza "ahora". En latitudes donde no oscurece del todo
 * (verano polar) se usa el crepúsculo náutico y se avisa.
 */
export function observationWindowFor(date, location) {
  const now = asDate(date);
  const observer = observerFor(location);
  const sunAlt = sunAltitudeAt(now, location);

  const tryWindow = (limit) => {
    const darkNow = sunAlt <= limit;
    const start = darkNow ? now : nextSunCrossing(observer, -1, now, limit);
    if (!start) return null;
    const end = nextSunCrossing(observer, +1, start, limit);
    if (!end) return null;
    return { start, end, isNow: darkNow, darkness: limit };
  };

  const win = tryWindow(ASTRO_TWILIGHT) ?? tryWindow(-12);
  if (!win) return { start: null, end: null, isNow: false, durationMin: 0, darkness: null, note: "En esta fecha y latitud el cielo no llega a oscurecer." };
  return {
    ...win,
    durationMin: Math.round((win.end.getTime() - win.start.getTime()) / 60000),
    note: win.darkness === ASTRO_TWILIGHT ? "" : "El cielo no llega a la noche astronómica: ventana con crepúsculo náutico.",
  };
}

/** Próximos hitos solares desde `date`: puesta, noche cerrada, fin de la noche y salida. */
export function solarTimeline(date, location) {
  const now = asDate(date);
  const observer = observerFor(location);
  return {
    sunset: nextSunCrossing(observer, -1, now, SUNRISE_ALT),
    dusk: nextSunCrossing(observer, -1, now, ASTRO_TWILIGHT),
    dawn: nextSunCrossing(observer, +1, now, ASTRO_TWILIGHT),
    sunrise: nextSunCrossing(observer, +1, now, SUNRISE_ALT),
  };
}

const COMPASS_NAMES = { N: "Norte", NE: "Noreste", E: "Este", SE: "Sudeste", S: "Sur", SO: "Sudoeste", O: "Oeste", NO: "Noroeste" };
export const compassName = (az) => COMPASS_NAMES[compassFromAzimuth(az)] ?? "—";

/** Constelación cuya figura queda más cerca de una dirección (o null si ninguna está a menos de `maxDeg`). */
export function nearestConstellation(labels, az, alt, maxDeg = 35) {
  let best = null;
  for (const label of labels ?? []) {
    if (label.alt < -5) continue;
    const distance = angularDistance(az, alt, label.az, label.alt);
    if (distance < maxDeg && (!best || distance < best.distance)) best = { ...label, distance };
  }
  return best;
}

/**
 * Foto del cielo para una ubicación e instante: estado solar, ventana de observación
 * y qué hay sobre el horizonte (planetas, estrellas brillantes, constelaciones, cielo profundo).
 */
export function computeSkyNow({ date, location, customObjects = [] }) {
  const now = asDate(date);
  const scene = computeSkyScene({ date: now, location, customObjects });
  const sunAlt = scene.sun?.alt;
  const phase = skyPhaseFromSun(sunAlt);
  const dark = Number.isFinite(sunAlt) && sunAlt < -12;
  const twilight = Number.isFinite(sunAlt) && sunAlt < -4;
  const up = (item, minAlt = 0) => item.alt > minAlt;
  const byMag = (a, b) => (a.mag ?? 99) - (b.mag ?? 99);
  const slim = (item) => ({ key: item.key, name: item.name, kind: item.kind, code: item.code, category: item.category, constellation: item.constellation, mag: item.mag, az: item.az, alt: item.alt, compass: item.compass });

  const NAKED_EYE_MAG = 6.5; // límite del ojo humano con cielo oscuro
  const planets = scene.objects
    .filter((item) => item.kind === "planet" && up(item, 0) && (item.mag ?? 99) <= NAKED_EYE_MAG && (dark || (twilight && (item.mag ?? 9) < 0)))
    .sort(byMag).map(slim);
  const telescopicPlanets = dark
    ? scene.objects.filter((item) => item.kind === "planet" && up(item, 10) && (item.mag ?? 99) > NAKED_EYE_MAG).map(slim)
    : [];
  const planetsUpByDay = scene.objects.filter((item) => item.kind === "planet" && up(item, 0)).sort(byMag).map(slim);

  const stars = scene.objects.filter((item) => item.kind === "star" && up(item, 10)).sort(byMag).slice(0, 6).map(slim);
  const deepSky = dark
    ? scene.objects.filter((item) => item.kind === "dso" && up(item, 25) && (item.mag ?? 99) <= 7.5).sort(byMag).slice(0, 5).map(slim)
    : [];
  const constellations = (scene.labels ?? []).filter((item) => item.alt > 10)
    .sort((a, b) => b.alt - a.alt)
    .map((item) => ({ name: item.name, az: item.az, alt: item.alt, compass: compassFromAzimuth(item.az) }));

  return {
    instant: now,
    sunAlt,
    phase,
    observable: dark,
    window: observationWindowFor(now, location),
    timeline: solarTimeline(now, location),
    planets,
    planetsHiddenByDaylight: dark ? [] : planetsUpByDay.filter((item) => !planets.some((p) => p.key === item.key)),
    telescopicPlanets,
    stars: twilight ? stars : [],
    constellations: twilight ? constellations : [],
    deepSky,
  };
}

/** Minutos hasta un instante (negativo si ya pasó). */
export const minutesUntil = (target, from = new Date()) => (target ? Math.round((asDate(target).getTime() - asDate(from).getTime()) / 60000) : null);

/** Texto corto "en 2 h 15 min" / "en 3 días" / "hace 1 h". */
export function relativeText(minutes) {
  if (!Number.isFinite(minutes)) return "";
  const abs = Math.abs(minutes);
  let body;
  if (abs < 60) body = `${abs} min`;
  else if (abs < 48 * 60) body = `${Math.floor(abs / 60)} h${abs % 60 ? ` ${abs % 60} min` : ""}`;
  else body = `${Math.round(abs / 1440)} días`;
  return minutes >= 0 ? `en ${body}` : `hace ${body}`;
}

export const formatDuration = (minutes) => (Number.isFinite(minutes) && minutes > 0 ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min` : "—");

/** Hora local corta (dd/mm HH:mm) en la zona IANA. */
export function formatShortLocal(date, timeZone) {
  if (!date) return "—";
  try {
    return new Intl.DateTimeFormat("es-AR", { timeZone, weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
  } catch {
    return asDate(date).toISOString().slice(0, 16).replace("T", " ") + " UTC";
  }
}

export { DAY_MS };
