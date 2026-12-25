const STORAGE_KEY = "astroamigos.skyGame.v1";
const EMPTY = { profile: null, logbooks: {} };

/** Lee la partida guardada. Nunca lanza: devuelve { data, error }. */
export function loadGame() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: EMPTY, error: null };
    const parsed = JSON.parse(raw);
    return {
      data: { profile: parsed.profile ?? null, logbooks: parsed.logbooks && typeof parsed.logbooks === "object" ? parsed.logbooks : {} },
      error: null,
    };
  } catch {
    return { data: EMPTY, error: "No se pudo leer la bitácora guardada en este navegador. Puedes jugar, pero el progreso podría no guardarse." };
  }
}

export function saveGame({ profile, logbooks }) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, logbooks }));
    return null;
  } catch {
    return "No se pudo guardar el progreso (almacenamiento del navegador lleno o bloqueado).";
  }
}
