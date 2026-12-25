import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { getDifficulty } from "../data/difficulties";
import { getEarnedBadges } from "../logic/badges";
import { gameReducer, getBook, initialGameState, profileKey } from "../logic/gameReducer";
import { getCurrentMission, getNextTarget } from "../logic/missions";
import { getRank } from "../logic/ranks";
import { loadGame, saveGame } from "../services/gameStorage";

export const MAX_NAME = 20;

/** Valida un apodo; devuelve un mensaje de error o null. */
export function validateNickname(name, { logbooks, characterId, currentKey }) {
  const trimmed = name.trim();
  if (!trimmed) return "Escribe un nombre para tu astrónomo/a.";
  if (trimmed.length > MAX_NAME) return `Máximo ${MAX_NAME} caracteres.`;
  const key = profileKey({ characterId, nickname: trimmed });
  if (key !== currentKey && logbooks[key]) return "Ya existe una bitácora con ese nombre para este personaje.";
  return null;
}

export function useSkyGame() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const [saveError, setSaveError] = useState(null);

  // Carga inicial (estado "loading" → "ready" | "error")
  useEffect(() => {
    const { data, error } = loadGame();
    dispatch({ type: "LOADED", data, error });
  }, []);

  // Persistencia automática
  useEffect(() => {
    if (state.status === "loading") return;
    setSaveError(saveGame({ profile: state.profile, logbooks: state.logbooks }));
  }, [state.status, state.profile, state.logbooks]);

  // La retroalimentación breve desaparece sola
  useEffect(() => {
    if (!state.feedback) return undefined;
    const t = setTimeout(() => dispatch({ type: "CLEAR_FEEDBACK", id: state.feedback.id }), 2600);
    return () => clearTimeout(t);
  }, [state.feedback]);

  const book = getBook(state);
  const difficulty = getDifficulty(book?.difficulty);
  const mission = state.mode === "missions" ? getCurrentMission(book) : null;
  const target = mission ? getNextTarget(book) : null;
  const discoveredIds = useMemo(() => new Set(book?.entries.map((e) => e.objectId) ?? []), [book]);
  const badges = useMemo(() => getEarnedBadges(book), [book]);

  const savedProfiles = useMemo(
    () => Object.values(state.logbooks).map((b) => ({ characterId: b.characterId, nickname: b.nickname, score: b.score, found: b.entries.length, difficulty: b.difficulty })),
    [state.logbooks],
  );

  const actions = {
    selectProfile: useCallback((characterId, nickname, difficultyId) => dispatch({ type: "SELECT_PROFILE", characterId, nickname, difficulty: difficultyId }), []),
    changeCharacter: useCallback(() => dispatch({ type: "CHANGE_CHARACTER" }), []),
    setMode: useCallback((mode) => dispatch({ type: "SET_MODE", mode }), []),
    setDifficulty: useCallback((id) => dispatch({ type: "SET_DIFFICULTY", difficulty: id }), []),
    requestHint: useCallback(() => dispatch({ type: "USE_HINT" }), []),
    skipMission: useCallback(() => dispatch({ type: "SKIP_MISSION" }), []),
    restartMissions: useCallback(() => dispatch({ type: "RESTART_MISSIONS" }), []),
    identify: useCallback((objectId) => dispatch({ type: "IDENTIFY", objectId, at: new Date().toISOString() }), []),
    miss: useCallback(() => dispatch({ type: "MISS", at: Date.now() }), []),
    closeDiscovery: useCallback(() => dispatch({ type: "CLOSE_DISCOVERY" }), []),
    resetLogbook: useCallback(() => dispatch({ type: "RESET_LOGBOOK" }), []),
    /** Cambia el nombre del personaje actual. Devuelve un mensaje de error o null si se guardó. */
    renameProfile: (name) => {
      const error = validateNickname(name, { logbooks: state.logbooks, characterId: state.profile.characterId, currentKey: profileKey(state.profile) });
      if (!error) dispatch({ type: "RENAME_PROFILE", nickname: name });
      return error;
    },
  };

  return {
    state,
    book,
    difficulty,
    mission,
    target,
    discoveredIds,
    badges,
    savedProfiles,
    rank: getRank(discoveredIds.size),
    warning: state.error ?? saveError,
    actions,
  };
}
