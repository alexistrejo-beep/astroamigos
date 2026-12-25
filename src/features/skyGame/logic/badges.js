import { MISSIONS } from "../data/missions";
import { SKY_OBJECTS } from "../data/skyObjects";

const has = (ids, list) => list.every((id) => ids.has(id));

const RULES = {
  primeraLuz: (s) => s.found.size >= 1,
  lunar: (s) => s.found.has("moon"),
  planetario: (s) => has(s.found, ["mars", "jupiter", "saturn"]),
  navegante: (s) => has(s.found, ["polaris", "sirius", "vega"]),
  orion: (s) => s.missions.some((m) => m.missionId === "ronda-orion"),
  galaxias: (s) => has(s.found, ["andromeda", "lmc"]),
  sinAyuda: (s) => s.missions.filter((m) => !m.hint).length >= 3,
  profundo: (s) => s.missions.some((m) => m.difficulty === "profundo"),
  bitacora: (s) => s.found.size >= SKY_OBJECTS.length,
  ruta: (s) => MISSIONS.every((mi) => s.missions.some((m) => m.missionId === mi.id)),
};

/** Lista de ids de insignias ganadas según el estado de la bitácora. */
export function getEarnedBadges(book) {
  if (!book) return [];
  const stats = { found: new Set(book.entries.map((e) => e.objectId)), missions: book.completedMissions ?? [] };
  return Object.keys(RULES).filter((id) => RULES[id](stats));
}
