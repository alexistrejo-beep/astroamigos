// Única puerta de entrada a astronomy-engine para el mini Stellarium de Mi Cielo.
// Convierte catálogos J2000 y cuerpos del Sistema Solar a acimut/altura locales.
import {
  Body, Equator, EquatorFromVector, HorizonFromVector, Illumination, Observer,
  RotateVector, Rotation_EQJ_HOR, Rotation_HOR_EQJ, Spherical, VectorFromHorizon, VectorFromSphere,
} from "astronomy-engine";
import { BRIGHT_STARS, BRIGHT_STARS_BY_ID } from "../data/brightStars";
import { BASE_CATALOG } from "../data/messierCatalog";
import { CONSTELLATIONS } from "../data/constellations";
import { compassFromAzimuth, normalizeAzimuth, seededRandom } from "../utils/skyCoordinates";

export const SOLAR_SYSTEM = [
  { body: Body.Sun, name: "Sol", kind: "sun", color: "#ffd66b" },
  { body: Body.Mercury, name: "Mercurio", kind: "planet", color: "#c9b7a1" },
  { body: Body.Venus, name: "Venus", kind: "planet", color: "#fff3c4" },
  { body: Body.Mars, name: "Marte", kind: "planet", color: "#ff8a5c" },
  { body: Body.Jupiter, name: "Júpiter", kind: "planet", color: "#f3d6a6" },
  { body: Body.Saturn, name: "Saturno", kind: "planet", color: "#e8cf8a" },
  { body: Body.Uranus, name: "Urano", kind: "planet", color: "#a9e6ee" },
  { body: Body.Neptune, name: "Neptuno", kind: "planet", color: "#7ea6ff" },
];

// Fondo decorativo de estrellas tenues: fijo en J2000 para que gire con el cielo.
const DECOR_STARS = (() => {
  const random = seededRandom(2027);
  return Array.from({ length: 520 }, () => ({
    ra: random() * 24,
    dec: (Math.asin(random() * 2 - 1) * 180) / Math.PI,
    mag: 3.8 + random() * 2.4,
  }));
})();

function toHorizontal(rotation, ra, dec, time) {
  const vec = VectorFromSphere(new Spherical(dec, ra * 15, 1), time);
  const hor = HorizonFromVector(RotateVector(rotation, vec), "normal");
  const az = normalizeAzimuth(hor.lon);
  return { az, alt: hor.lat, compass: compassFromAzimuth(az) };
}

function observerFor(location) {
  const lat = Number(location?.lat);
  const lon = Number(location?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("La ubicación activa no tiene coordenadas válidas.");
  return new Observer(lat, lon, 0);
}

/**
 * Calcula la posición local de todo lo dibujable para una ubicación e instante.
 * @returns {{ objects, decor, lines, sun, time }}
 */
export function computeSkyScene({ date, location, customObjects = [] }) {
  const instant = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(instant.getTime())) throw new Error("La fecha activa del cielo no es válida.");
  const observer = observerFor(location);
  const rotation = Rotation_EQJ_HOR(instant, observer);

  const stars = BRIGHT_STARS.map((item) => ({
    key: `star:${item.id}`, kind: "star", id: item.id, name: item.name, mag: item.mag,
    constellation: item.constellation, category: "Estrella / Sistema", color: item.color,
    ra: item.ra, dec: item.dec, ...toHorizontal(rotation, item.ra, item.dec, instant),
  }));
  const starPos = Object.fromEntries(stars.map((item) => [item.id, item]));

  const deepSky = BASE_CATALOG.filter((item) => !item.starId).map((item) => ({
    key: `dso:${item.code}`, kind: "dso", code: item.code, name: item.name, mag: item.mag,
    constellation: item.constellation, category: item.category, note: item.note,
    ra: item.ra, dec: item.dec, ...toHorizontal(rotation, item.ra, item.dec, instant),
  }));

  const custom = customObjects
    .filter((item) => Number.isFinite(item?.ra) && Number.isFinite(item?.dec))
    .map((item) => ({
      key: `custom:${item.code}`, kind: "custom", code: item.code, name: item.name, mag: item.mag,
      constellation: item.constellation || "", category: item.category, note: item.notes,
      ra: item.ra, dec: item.dec, ...toHorizontal(rotation, item.ra, item.dec, instant),
    }));

  const solar = SOLAR_SYSTEM.map((item) => {
    try {
      const eq = Equator(item.body, instant, observer, false, true); // J2000 topocéntrico
      let mag = null;
      try { mag = Illumination(item.body, instant)?.mag ?? null; } catch { mag = null; }
      return {
        key: `body:${item.body}`, kind: item.kind, id: item.body, name: item.name, color: item.color,
        mag, category: item.kind === "planet" ? "Planeta" : item.kind === "sun" ? "Estrella / Sistema" : "Satélite",
        ra: eq.ra, dec: eq.dec, ...toHorizontal(rotation, eq.ra, eq.dec, instant),
      };
    } catch {
      return null; // un cuerpo que falla no rompe el resto de la escena
    }
  }).filter(Boolean);

  const decor = DECOR_STARS.map((item) => ({ mag: item.mag, ...toHorizontal(rotation, item.ra, item.dec, instant) }));

  const lines = CONSTELLATIONS.flatMap((constellation) => constellation.lines
    .map(([a, b]) => (starPos[a] && starPos[b] ? { constellation: constellation.name, a: starPos[a], b: starPos[b] } : null))
    .filter(Boolean));

  const labels = CONSTELLATIONS.map((constellation) => {
    const members = [...new Set(constellation.lines.flat())].map((id) => starPos[id]).filter(Boolean);
    if (!members.length) return null;
    // Centro aproximado: promedio vectorial de las estrellas de la figura.
    const sum = members.reduce((acc, item) => {
      const a = (item.az * Math.PI) / 180; const h = (item.alt * Math.PI) / 180;
      return [acc[0] + Math.cos(h) * Math.sin(a), acc[1] + Math.cos(h) * Math.cos(a), acc[2] + Math.sin(h)];
    }, [0, 0, 0]);
    const az = normalizeAzimuth((Math.atan2(sum[0], sum[1]) * 180) / Math.PI);
    const alt = (Math.atan2(sum[2], Math.hypot(sum[0], sum[1])) * 180) / Math.PI;
    return { name: constellation.name, az, alt };
  }).filter(Boolean);

  const objects = [...solar, ...stars, ...deepSky, ...custom];
  return { objects, decor, lines, labels, sun: solar.find((item) => item.kind === "sun") || null, time: instant };
}

/** Acimut/altura locales -> RA/Dec J2000 (para fijar en el cielo un objeto nuevo). */
export function horizontalToEquatorialJ2000({ az, alt, date, location }) {
  const instant = date instanceof Date ? date : new Date(date);
  const observer = observerFor(location);
  const vecHor = VectorFromHorizon(new Spherical(alt, normalizeAzimuth(az), 1), instant, "normal");
  const eq = EquatorFromVector(RotateVector(Rotation_HOR_EQJ(instant, observer), vecHor));
  return { ra: ((eq.ra % 24) + 24) % 24, dec: eq.dec };
}

/** Estado del cielo según la altura del Sol (más preciso que la hora del reloj). */
export function skyPhaseFromSun(sunAlt) {
  if (!Number.isFinite(sunAlt)) return { id: "unknown", label: "Sin datos solares" };
  if (sunAlt > 0) return { id: "day", label: "Día (Sol sobre el horizonte)" };
  if (sunAlt > -6) return { id: "civil", label: "Crepúsculo civil" };
  if (sunAlt > -12) return { id: "nautical", label: "Crepúsculo náutico" };
  if (sunAlt > -18) return { id: "astro", label: "Crepúsculo astronómico" };
  return { id: "night", label: "Noche cerrada" };
}

export const findStarById = (id) => BRIGHT_STARS_BY_ID[id] || null;
