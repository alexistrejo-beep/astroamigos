import { DEFAULT_DIFFICULTY, DIFFICULTIES, getDifficulty } from "../data/difficulties";
import { MISSIONS } from "../data/missions";
import { getEarnedBadges } from "./badges";
import { getCurrentMission, POINTS, scaled } from "./missions";

export const profileKey = (p) => (p ? `${p.characterId}:${p.nickname.trim().toLowerCase()}` : null);

const emptyBook = (profile, difficulty = DEFAULT_DIFFICULTY) => ({
  characterId: profile.characterId,
  nickname: profile.nickname,
  difficulty,
  entries: [],
  score: 0,
  missionIndex: 0,
  missionProgress: [],
  completedMissions: [],
});

/** Completa campos que faltan en bitácoras guardadas por versiones anteriores. */
export function normalizeBook(raw) {
  const book = { ...emptyBook({ characterId: raw.characterId, nickname: raw.nickname ?? "" }), ...raw };
  if (!DIFFICULTIES.some((d) => d.id === book.difficulty)) book.difficulty = DEFAULT_DIFFICULTY;
  book.entries = Array.isArray(book.entries) ? book.entries : [];
  book.missionProgress = Array.isArray(book.missionProgress) ? book.missionProgress : [];
  book.completedMissions = Array.isArray(book.completedMissions) ? book.completedMissions : [];
  book.missionIndex = Math.min(Math.max(0, Number(book.missionIndex) || 0), MISSIONS.length);
  book.score = Number(book.score) || 0;
  return book;
}

export const getBook = (state) => {
  const key = profileKey(state.profile);
  return key ? state.logbooks[key] ?? emptyBook(state.profile) : null;
};

const withBook = (state, book) => ({ ...state, logbooks: { ...state.logbooks, [profileKey(state.profile)]: book } });

export const initialGameState = {
  status: "loading", // loading | ready | error (error = se juega sin guardar)
  error: null,
  profile: null,
  logbooks: {},
  mode: "missions", // missions | free
  hintUsed: false,
  discovery: null,
  feedback: null,
};

export function gameReducer(state, action) {
  switch (action.type) {
    case "LOADED": {
      const logbooks = {};
      for (const [k, b] of Object.entries(action.data.logbooks)) if (b?.characterId) logbooks[k] = normalizeBook(b);
      const profile = action.data.profile && logbooks[profileKey(action.data.profile)] ? action.data.profile : null;
      return { ...state, status: action.error ? "error" : "ready", error: action.error ?? null, profile, logbooks };
    }

    case "SELECT_PROFILE": {
      const profile = { characterId: action.characterId, nickname: action.nickname.trim() };
      const existing = state.logbooks[profileKey(profile)];
      const book = existing
        ? { ...existing, difficulty: action.difficulty ?? existing.difficulty }
        : emptyBook(profile, action.difficulty ?? DEFAULT_DIFFICULTY);
      return withBook({ ...state, profile, hintUsed: false, discovery: null, feedback: null }, book);
    }

    case "RENAME_PROFILE": {
      const oldKey = profileKey(state.profile);
      const profile = { ...state.profile, nickname: action.nickname.trim() };
      const newKey = profileKey(profile);
      const book = { ...state.logbooks[oldKey], nickname: profile.nickname };
      const logbooks = { ...state.logbooks };
      delete logbooks[oldKey];
      logbooks[newKey] = book;
      return { ...state, profile, logbooks };
    }

    case "CHANGE_CHARACTER":
      return { ...state, profile: null, discovery: null, feedback: null };

    case "SET_MODE":
      return { ...state, mode: action.mode, hintUsed: false, feedback: null };

    case "SET_DIFFICULTY":
      return withBook({ ...state, hintUsed: false }, { ...getBook(state), difficulty: action.difficulty });

    case "USE_HINT":
      return { ...state, hintUsed: true };

    case "SKIP_MISSION": {
      const book = getBook(state);
      return withBook({ ...state, hintUsed: false }, { ...book, missionIndex: Math.min(book.missionIndex + 1, MISSIONS.length), missionProgress: [] });
    }

    case "RESTART_MISSIONS":
      return withBook({ ...state, hintUsed: false }, { ...getBook(state), missionIndex: 0, missionProgress: [] });

    case "MISS":
      return { ...state, feedback: { id: action.at, text: "No hay nada en la mira. Acerca un objeto al círculo central." } };

    case "CLEAR_FEEDBACK":
      return state.feedback?.id === action.id ? { ...state, feedback: null } : state;

    case "IDENTIFY": {
      const book = getBook(state);
      const difficulty = getDifficulty(book.difficulty);
      const mission = state.mode === "missions" ? getCurrentMission(book) : null;
      const id = action.objectId;
      const isNew = !book.entries.some((e) => e.objectId === id);
      const isTarget = !!mission && mission.targets.includes(id) && !book.missionProgress.includes(id);

      let missionProgress = book.missionProgress;
      let completed = false;
      if (isTarget) {
        missionProgress = [...missionProgress, id];
        completed = mission.targets.every((t) => missionProgress.includes(t));
      }

      let points = 0;
      if (completed) points = scaled(state.hintUsed && difficulty.hintPenalty ? POINTS.missionWithHint : POINTS.missionNoHint, difficulty);
      else if (isTarget) points = scaled(POINTS.roundStep, difficulty);
      else if (isNew) points = scaled(POINTS.newDiscovery, difficulty);

      const entries = isNew
        ? [...book.entries, { objectId: id, firstSeenAt: action.at, sightings: 1 }]
        : book.entries.map((e) => (e.objectId === id ? { ...e, sightings: e.sightings + 1 } : e));

      const nextBook = {
        ...book,
        entries,
        score: book.score + points,
        missionIndex: completed ? book.missionIndex + 1 : book.missionIndex,
        missionProgress: completed ? [] : missionProgress,
        completedMissions: completed
          ? [...book.completedMissions, { missionId: mission.id, at: action.at, hint: state.hintUsed, difficulty: difficulty.id }]
          : book.completedMissions,
      };

      const before = new Set(getEarnedBadges(book));
      const newBadges = getEarnedBadges(nextBook).filter((b) => !before.has(b));

      return {
        ...withBook(state, nextBook),
        hintUsed: completed ? false : state.hintUsed,
        feedback: null,
        discovery: {
          objectId: id,
          outcome: completed ? "mission" : isTarget ? "progress" : mission ? "other" : "free",
          points,
          isNew,
          missionTitle: mission?.title ?? null,
          pendingIds: mission ? mission.targets.filter((t) => !missionProgress.includes(t)) : [],
          progress: mission ? { found: missionProgress.length, total: mission.targets.length } : null,
          newBadges,
        },
      };
    }

    case "CLOSE_DISCOVERY":
      return { ...state, discovery: null };

    case "RESET_LOGBOOK": {
      const book = getBook(state);
      return withBook({ ...state, hintUsed: false }, emptyBook(state.profile, book.difficulty));
    }

    default:
      return state;
  }
}
