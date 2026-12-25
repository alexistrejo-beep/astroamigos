import { useCallback, useEffect, useState } from "react";
import { EXPLANATION_MODES } from "../data/spaceTelescopesData";

const STORAGE_KEY = "astroamigos.spaceTelescopes.mode";
const VALID_MODES = Object.values(EXPLANATION_MODES);

function readStoredMode() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return VALID_MODES.includes(stored) ? stored : EXPLANATION_MODES.SCIENCE;
  } catch {
    return EXPLANATION_MODES.SCIENCE;
  }
}

/** Modo de explicación (científica / para niños), recordado entre visitas. */
export function useExplanationMode() {
  const [mode, setModeState] = useState(readStoredMode);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* almacenamiento no disponible (modo privado): se ignora */
    }
  }, [mode]);

  const setMode = useCallback((next) => {
    if (VALID_MODES.includes(next)) setModeState(next);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((current) => (current === EXPLANATION_MODES.KIDS ? EXPLANATION_MODES.SCIENCE : EXPLANATION_MODES.KIDS));
  }, []);

  return { mode, setMode, toggleMode, isKids: mode === EXPLANATION_MODES.KIDS };
}
