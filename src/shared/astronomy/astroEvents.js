// Motor de eventos astronómicos NO lunares, calculado con efemérides (astronomy-engine).
// Lo usan "Cielo" y "Mi cielo". La Luna y sus fases viven sólo en la sección Luna.
// Todo instante sale como ISO 8601 en UTC; cada vista lo convierte a la zona horaria local.
import {
  Body, NextGlobalSolarEclipse, Observer, SearchGlobalSolarEclipse, SearchLocalSolarEclipse,
  SearchMaxElongation, SearchRelativeLongitude, Seasons,
} from "astronomy-engine";

const DAY_MS = 86400000;

export const EVENT_KINDS = {
  season: "Solsticios y estaciones",
  meteor: "Lluvias de meteoros",
  eclipse: "Eclipses",
  planet: "Oposiciones y elongaciones",
};

/** Lluvias de meteoros principales (pico orientativo, IMO). dec = declinación del radiante. */
export const METEOR_SHOWERS = [
  { id: "cuadrantidas", name: "Cuadrántidas", month: 1, day: 4, zhr: 110, dec: 49, constellation: "Boyero" },
  { id: "liridas", name: "Líridas", month: 4, day: 22, zhr: 18, dec: 34, constellation: "Lira" },
  { id: "eta-acuaridas", name: "Eta Acuáridas", month: 5, day: 6, zhr: 50, dec: -1, constellation: "Acuario" },
  { id: "delta-acuaridas", name: "Delta Acuáridas del Sur", month: 7, day: 30, zhr: 25, dec: -16, constellation: "Acuario" },
  { id: "perseidas", name: "Perseidas", month: 8, day: 13, zhr: 100, dec: 58, constellation: "Perseo" },
  { id: "orionidas", name: "Oriónidas", month: 10, day: 21, zhr: 20, dec: 16, constellation: "Orión" },
  { id: "leonidas", name: "Leónidas", month: 11, day: 17, zhr: 15, dec: 22, constellation: "Leo" },
  { id: "geminidas", name: "Gemínidas", month: 12, day: 14, zhr: 150, dec: 33, constellation: "Géminis" },
];

const OUTER_PLANETS = [
  { body: Body.Mars, name: "Marte" },
  { body: Body.Jupiter, name: "Júpiter" },
  { body: Body.Saturn, name: "Saturno" },
  { body: Body.Uranus, name: "Urano" },
  { body: Body.Neptune, name: "Neptuno" },
];

const ECLIPSE_KIND = { total: "total", annular: "anular", partial: "parcial", hybrid: "híbrido" };
const SUN_SAFETY = "Nunca mires el Sol directamente ni con binoculares o telescopio sin filtros solares certificados (ISO 12312-2).";

const iso = (date) => date.toISOString();
const isFiniteLatLon = (location) => Number.isFinite(Number(location?.lat)) && Number.isFinite(Number(location?.lon));

/** Altura máxima (°) que alcanza un punto de declinación `dec` visto desde la latitud `lat`. */
export const maxAltitude = (dec, lat) => 90 - Math.abs(lat - dec);

function seasonEvents(from, to, lat) {
  const south = lat < 0;
  const out = [];
  for (let year = from.getUTCFullYear(); year <= to.getUTCFullYear(); year += 1) {
    let s;
    try { s = Seasons(year); } catch { continue; }
    const items = [
      ["mar", "Equinoccio de marzo", s.mar_equinox, south ? "el otoño" : "la primavera"],
      ["jun", "Solsticio de junio", s.jun_solstice, south ? "el invierno" : "el verano"],
      ["sep", "Equinoccio de septiembre", s.sep_equinox, south ? "la primavera" : "el otoño"],
      ["dic", "Solsticio de diciembre", s.dec_solstice, south ? "el verano" : "el invierno"],
    ];
    for (const [key, title, time, season] of items) {
      const date = time.date;
      if (date < from || date > to) continue;
      const solstice = key === "jun" || key === "dic";
      out.push({
        id: `season-${key}-${year}`, kind: "season", title, date: iso(date),
        summary: `Comienza ${season} astronómic${season.startsWith("la") ? "a" : "o"} en tu hemisferio. ${solstice ? (season === "el verano" ? "Día más largo del año." : "Noche más larga del año: más horas para observar.") : "Día y noche duran casi lo mismo."}`,
        favored: "todos", source: "https://aa.usno.navy.mil/data/Earth_Seasons", sourceLabel: "USNO",
      });
    }
  }
  return out;
}

function meteorEvents(from, to, lat) {
  const out = [];
  for (let year = from.getUTCFullYear(); year <= to.getUTCFullYear(); year += 1) {
    for (const shower of METEOR_SHOWERS) {
      // Pico orientativo a las 06:00 UTC (madrugada en América); la mejor hora local es antes del amanecer.
      const date = new Date(Date.UTC(year, shower.month - 1, shower.day, 6));
      if (date < from || date > to) continue;
      const radiantMax = maxAltitude(shower.dec, lat);
      // Tasa visible aproximada: ZHR × sen(altura del radiante), sin contar cielo ni horizonte.
      const rate = radiantMax <= 0 ? 0 : Math.round(shower.zhr * Math.sin((radiantMax * Math.PI) / 180));
      const local = radiantMax <= 0
        ? "Desde tu latitud el radiante no sale: prácticamente no se ve."
        : radiantMax < 20
          ? `Radiante muy bajo desde tu latitud (máx. ${Math.round(radiantMax)}°): pocas estrellas fugaces, hasta ~${rate} por hora.`
          : `Radiante hasta ${Math.round(radiantMax)}° de altura desde tu latitud: hasta ~${rate} meteoros por hora con cielo oscuro.`;
      out.push({
        id: `meteor-${shower.id}-${year}`, kind: "meteor", title: shower.name, date: iso(date),
        summary: `Radiante en ${shower.constellation}. Pico orientativo: mirá en la madrugada local, lejos de luces. ${local}`,
        favored: shower.dec > 20 ? "norte" : shower.dec < -10 ? "sur" : "todos",
        local: { visible: radiantMax > 0, rate, radiantMax: Math.round(radiantMax) },
        source: "https://www.imo.net/resources/calendar/", sourceLabel: "IMO",
      });
    }
  }
  return out;
}

function planetEvents(from, to) {
  const out = [];
  for (const planet of OUTER_PLANETS) {
    try {
      const time = SearchRelativeLongitude(planet.body, 0, from);
      if (time && time.date <= to) {
        out.push({
          id: `planet-opp-${planet.name}-${time.date.getUTCFullYear()}`, kind: "planet", title: `Oposición de ${planet.name}`, date: iso(time.date),
          summary: `${planet.name} queda opuesto al Sol: sale al atardecer, cruza el cielo toda la noche y luce más brillante y grande que en el resto del año.`,
          favored: "todos", source: "https://ssd.jpl.nasa.gov/horizons/", sourceLabel: "Efemérides JPL / astronomy-engine",
        });
      }
    } catch { /* un planeta que falla no rompe la lista */ }
  }
  for (const [body, name, count] of [[Body.Venus, "Venus", 2], [Body.Mercury, "Mercurio", 4]]) {
    let start = from;
    for (let i = 0; i < count; i += 1) {
      try {
        const event = SearchMaxElongation(body, start);
        if (!event || event.time.date > to) break;
        const evening = event.visibility === "evening";
        out.push({
          id: `planet-elong-${name}-${event.time.date.toISOString().slice(0, 10)}`, kind: "planet",
          title: `Máxima elongación ${evening ? "vespertina" : "matutina"} de ${name}`, date: iso(event.time.date),
          summary: `${name} se separa ${Math.round(event.elongation)}° del Sol: buscalo ${evening ? "al oeste después de la puesta" : "al este antes del amanecer"}.`,
          favored: "todos", source: "https://ssd.jpl.nasa.gov/horizons/", sourceLabel: "Efemérides JPL / astronomy-engine",
        });
        start = new Date(event.time.date.getTime() + 20 * DAY_MS);
      } catch { break; }
    }
  }
  return out;
}

function eclipseEvents(from, to, location) {
  const out = [];
  const observer = isFiniteLatLon(location) ? new Observer(Number(location.lat), Number(location.lon), 0) : null;
  let eclipse;
  try { eclipse = SearchGlobalSolarEclipse(from); } catch { return out; }
  for (let guard = 0; eclipse && eclipse.peak.date <= to && guard < 6; guard += 1) {
    const peak = eclipse.peak.date;
    let local = null;
    if (observer) {
      try {
        const le = SearchLocalSolarEclipse(new Date(peak.getTime() - 2 * DAY_MS), observer);
        const near = Math.abs(le.peak.time.date.getTime() - peak.getTime()) < DAY_MS;
        if (near && le.peak.altitude > 0) {
          local = { visible: true, kind: ECLIPSE_KIND[le.kind] ?? le.kind, obscuration: Math.round((le.obscuration ?? 0) * 100), peak: iso(le.peak.time.date), altitude: Math.round(le.peak.altitude) };
        } else local = { visible: false };
      } catch { local = null; }
    }
    const kind = ECLIPSE_KIND[eclipse.kind] ?? eclipse.kind;
    const localText = !local ? "Verificá la franja de visibilidad en un mapa oficial."
      : local.visible ? `Visible desde tu ubicación como eclipse ${local.kind}: el Sol quedará cubierto ~${local.obscuration}% (Sol a ${local.altitude}° en el máximo).`
        : "No es visible desde tu ubicación.";
    out.push({
      id: `eclipse-solar-${peak.toISOString().slice(0, 10)}`, kind: "eclipse", title: `Eclipse solar ${kind}`,
      date: iso(local?.visible ? new Date(local.peak) : peak),
      summary: `${localText} Máximo global ${kind}.`, favored: "todos", safety: SUN_SAFETY, local,
      source: "https://science.nasa.gov/eclipses/", sourceLabel: "NASA",
    });
    try { eclipse = NextGlobalSolarEclipse(eclipse.peak); } catch { break; }
  }
  return out;
}

/**
 * Próximos eventos no lunares para una ubicación.
 * @param {{ from?: Date, days?: number, location: { lat:number, lon:number } }} options
 * @returns {Array<{id,kind,title,date,summary,favored,safety?,local?,source,sourceLabel}>} ordenados por fecha
 */
export function computeAstroEvents({ from = new Date(), days = 400, location }) {
  const start = from instanceof Date ? from : new Date(from);
  if (Number.isNaN(start.getTime())) throw new Error("Fecha de inicio inválida para los eventos.");
  const end = new Date(start.getTime() + days * DAY_MS);
  const lat = Number(location?.lat);
  const safeLat = Number.isFinite(lat) ? lat : -27.37; // Posadas como respaldo
  return [
    ...seasonEvents(start, end, safeLat),
    ...meteorEvents(start, end, safeLat),
    ...planetEvents(start, end),
    ...eclipseEvents(start, end, location),
  ].sort((a, b) => new Date(a.date) - new Date(b.date));
}
