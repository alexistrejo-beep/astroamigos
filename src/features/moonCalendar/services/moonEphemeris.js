// Única puerta de entrada a astronomy-engine para el calendario lunar.
// Precisión de la librería: del orden de 1 minuto de arco en posiciones (ver su documentación).
import { Body, GeoMoon, Illumination, KM_PER_AU, MoonPhase, NextMoonQuarter, Observer, SearchMoonPhase, SearchMoonQuarter, SearchRiseSet } from "astronomy-engine";

const DAY_MS = 86400000;

/**
 * Estado de la Luna en un instante (geocéntrico: igual para todo el planeta).
 * phaseAngle: 0 = nueva, 90 = cuarto creciente, 180 = llena, 270 = cuarto menguante.
 */
export function getMoonState(date) {
  const phaseAngle = MoonPhase(date);
  const illumination = Illumination(Body.Moon, date).phase_fraction;
  const previousNew = SearchMoonPhase(0, date, -35);
  return {
    phaseAngle,
    illumination,
    waxing: phaseAngle < 180,
    ageDays: previousNew ? (date.getTime() - previousNew.date.getTime()) / DAY_MS : null,
    distanceKm: GeoMoon(date).Length() * KM_PER_AU,
  };
}

/** Fases principales (0 nueva, 1 cuarto creciente, 2 llena, 3 cuarto menguante) entre `start` y `end`. */
export function getQuarterEvents(start, end) {
  const events = [];
  let mq = SearchMoonQuarter(start);
  while (mq.time.date < end) {
    events.push({ quarter: mq.quarter, date: mq.time.date });
    mq = NextMoonQuarter(mq);
  }
  return events;
}

/** Próximas `count` fases principales a partir de `from`. */
export function getNextQuarters(from, count = 4) {
  const events = [];
  let mq = SearchMoonQuarter(from);
  for (let i = 0; i < count; i++) {
    events.push({ quarter: mq.quarter, date: mq.time.date });
    mq = NextMoonQuarter(mq);
  }
  return events;
}

/**
 * Salida y puesta de la Luna dentro del día local [dayStart, dayEnd).
 * Algunos días no hay salida o puesta (la Luna se retrasa ~50 min cada día): se devuelve null.
 */
export function getMoonRiseSet(lat, lon, dayStart, dayEnd) {
  const observer = new Observer(lat, lon, 0);
  const span = (dayEnd.getTime() - dayStart.getTime()) / DAY_MS;
  const inDay = (t) => (t && t.date < dayEnd ? t.date : null);
  return {
    rise: inDay(SearchRiseSet(Body.Moon, observer, +1, dayStart, span)),
    set: inDay(SearchRiseSet(Body.Moon, observer, -1, dayStart, span)),
  };
}
