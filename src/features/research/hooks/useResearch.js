import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage, researchQuestion, suggestTopics } from "../services/researchService";

export const RESEARCH_STATUS = Object.freeze({
  IDLE: "idle",
  LOADING: "loading",
  SUCCESS: "success",
  EMPTY: "empty",
  ERROR: "error",
});

const INITIAL_STATE = {
  status: RESEARCH_STATUS.IDLE,
  result: null,
  error: null,
  lastQuery: "",
};

/**
 * Estado de la lupita de Investigación.
 * - Cancela la búsqueda anterior (AbortController) cada vez que empieza otra.
 * - Búsqueda "en vivo" con espera (debounce) al escribir; búsqueda inmediata al enviar.
 * - Ignora respuestas tardías de búsquedas antiguas y no actualiza estado tras desmontar.
 */
export function useResearch({ live = true, debounceMs = 650, minLiveChars = 4 } = {}) {
  const [query, setQueryState] = useState("");
  const [state, setState] = useState(INITIAL_STATE);

  const queryRef = useRef("");
  const controllerRef = useRef(null);
  const debounceRef = useRef(null);
  const requestIdRef = useRef(0);

  const cancelPending = useCallback(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = null;
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);

  const runSearch = useCallback(
    async (text) => {
      const trimmed = String(text ?? "").trim();
      cancelPending();
      const requestId = ++requestIdRef.current;

      if (!trimmed) {
        setState(INITIAL_STATE);
        return;
      }

      const controller = new AbortController();
      controllerRef.current = controller;
      setState((previous) => ({ ...previous, status: RESEARCH_STATUS.LOADING, error: null, lastQuery: trimmed }));

      try {
        const result = await researchQuestion(trimmed, { signal: controller.signal });
        if (controller.signal.aborted || requestId !== requestIdRef.current) return;

        const hasContent = Boolean(result?.localAnswer) || (result?.wikiResults?.length ?? 0) > 0;
        setState({
          status: hasContent ? RESEARCH_STATUS.SUCCESS : RESEARCH_STATUS.EMPTY,
          result: result ?? null,
          error: null,
          lastQuery: trimmed,
        });
      } catch (error) {
        if (controller.signal.aborted || requestId !== requestIdRef.current) return;
        setState({
          status: RESEARCH_STATUS.ERROR,
          result: null,
          error: { message: getErrorMessage(error), type: error?.type ?? "unknown", suggestions: suggestTopics() },
          lastQuery: trimmed,
        });
      } finally {
        if (controllerRef.current === controller) controllerRef.current = null;
      }
    },
    [cancelPending],
  );

  /** Actualiza el texto; si `live` está activo, programa una búsqueda tras dejar de escribir. */
  const setQuery = useCallback(
    (text, options = {}) => {
      const value = String(text ?? "");
      queryRef.current = value;
      setQueryState(value);

      const shouldLive = options.live ?? live;
      clearTimeout(debounceRef.current);
      if (!shouldLive) return;

      if (value.trim().length >= minLiveChars) {
        debounceRef.current = setTimeout(() => runSearch(value), debounceMs);
      } else if (!value.trim()) {
        cancelPending();
        requestIdRef.current += 1;
        setState(INITIAL_STATE);
      }
    },
    [live, minLiveChars, debounceMs, runSearch, cancelPending],
  );

  /** Búsqueda inmediata (lupita / Enter / pregunta sugerida). */
  const search = useCallback(
    (text) => {
      const value = typeof text === "string" ? text : queryRef.current;
      if (typeof text === "string") {
        queryRef.current = text;
        setQueryState(text);
      }
      return runSearch(value);
    },
    [runSearch],
  );

  const retry = useCallback(() => runSearch(state.lastQuery || queryRef.current), [runSearch, state.lastQuery]);

  const reset = useCallback(() => {
    cancelPending();
    requestIdRef.current += 1;
    queryRef.current = "";
    setQueryState("");
    setState(INITIAL_STATE);
  }, [cancelPending]);

  useEffect(
    () => () => {
      cancelPending();
      requestIdRef.current += 1;
    },
    [cancelPending],
  );

  return {
    query,
    setQuery,
    search,
    retry,
    reset,
    status: state.status,
    result: state.result,
    error: state.error,
    lastQuery: state.lastQuery,
    isLoading: state.status === RESEARCH_STATUS.LOADING,
  };
}
