import { MISSIONS } from "../data/missions";
import { getSkyObject } from "../data/skyObjects";
import { altitudeText, directionLabel, directionName } from "../utils/skyMath";

export const POINTS = { missionNoHint: 150, missionWithHint: 100, roundStep: 60, newDiscovery: 50 };

export const getCurrentMission = (book) => (book ? MISSIONS[book.missionIndex] ?? null : null);

/** Ids de objetivos que aún faltan en la misión actual. */
export function getPendingTargets(book) {
  const mission = getCurrentMission(book);
  if (!mission) return [];
  return mission.targets.filter((id) => !book.missionProgress.includes(id));
}

/** Próximo objeto a buscar (el primero pendiente de la misión). */
export const getNextTarget = (book) => getSkyObject(getPendingTargets(book)[0]) ?? null;

export function buildHint(obj, difficulty) {
  return {
    direction: `Mira hacia el ${directionName(obj.az)} (${directionLabel(obj.az)}), ${altitudeText(obj.alt)}.`,
    clue: difficulty.hintClue ? obj.clue : null,
  };
}

export const scaled = (points, difficulty) => Math.round(points * difficulty.multiplier);
