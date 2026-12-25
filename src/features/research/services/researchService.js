import { astronomyTopics, FEATURED_TOPIC_IDS } from "../data/astronomyTopics";
import { referenceSources } from "../data/referenceSources";
import { normalizeText, sanitizeQuery, stripHtml, toSearchTerms } from "../utils/textUtils";
import { buildWikipediaUrl, getHostname, getSafeUrl } from "../utils/urlValidator";

const WIKIPEDIA_API = "https://es.wikipedia.org/w/api.php";
const REQUEST_TIMEOUT_MS = 10000;
const MAX_WIKI_RESULTS = 3;

/* ------------------------------------------------------------------ */
/* Errores                                                              */
/* ------------------------------------------------------------------ */

export class ResearchError extends Error {
  constructor(type, message, cause) {
    super(message);
    this.name = "ResearchError";
    this.type = type; // "network" | "timeout" | "offline" | "http" | "invalid-response" | "empty-query"
    this.cause = cause;
  }
}

export function isAbortError(error) {
  return error?.name === "AbortError";
}

export function getErrorMessage(error) {
  if (error instanceof ResearchError) return error.message;
  return "Ocurrió un problema inesperado al consultar las referencias.";
}

/* ------------------------------------------------------------------ */
/* Base de conocimiento local                                           */
/* ------------------------------------------------------------------ */

const TOPIC_INDEX = astronomyTopics.map((topic) => ({
  topic,
  keywords: (topic?.keywords ?? []).map(normalizeText).filter(Boolean),
}));

const sourcesById = new Map(referenceSources.map((source) => [source.id, source]));

/** Busca el tema curado que mejor coincide con la pregunta (o null). */
export function findLocalTopic(query) {
  const normalized = ` ${normalizeText(query)} `;
  if (!normalized.trim()) return null;

  let best = null;
  let bestScore = 0;
  for (const { topic, keywords } of TOPIC_INDEX) {
    const score = keywords.reduce(
      (total, keyword) => (normalized.includes(` ${keyword} `) ? total + keyword.split(" ").length : total),
      0,
    );
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  return best;
}

/** Temas sugeridos para mostrar en estados vacíos o de error. */
export function suggestTopics(excludeId = null, limit = 5) {
  return FEATURED_TOPIC_IDS.filter((id) => id !== excludeId)
    .map((id) => astronomyTopics.find((topic) => topic.id === id))
    .filter(Boolean)
    .slice(0, limit)
    .map((topic) => ({ id: topic.id, title: topic.title, question: topic.question ?? topic.title }));
}

function toLocalAnswer(topic) {
  if (!topic) return null;
  const wikipediaUrl = getSafeUrl(buildWikipediaUrl(topic?.wikipediaTitle ?? topic?.title ?? ""));
  return {
    id: topic.id,
    title: topic.title ?? "Respuesta",
    summary: topic.summary ?? "",
    confirmed: Array.isArray(topic.confirmed) ? topic.confirmed : (Array.isArray(topic.facts) ? topic.facts : []),
    estimates: Array.isArray(topic.estimates) ? topic.estimates : [],
    openQuestions: Array.isArray(topic.openQuestions) ? topic.openQuestions : [],
    facts: Array.isArray(topic.facts) ? topic.facts : [],
    wikipediaUrl: wikipediaUrl ?? "https://es.wikipedia.org/wiki/Portal:Astronom%C3%ADa",
    relatedSources: (topic.relatedSources ?? [])
      .filter((id) => typeof id === "string")
      .map((id) => sourcesById.get(id))
      .filter((source) => source)
      .map((source) => ({ id: source.id, name: source?.name ?? "Referencia", url: getSafeUrl(source?.url) }))
      .filter((source) => source.url),
  };
}

/* ------------------------------------------------------------------ */
/* Lugares de referencia                                                */
/* ------------------------------------------------------------------ */

/** Lista de referencias con la URL ya validada. Las inválidas quedan marcadas, nunca rompen. */
export function getReferenceSources() {
  return referenceSources
    .filter((source) => source && typeof source === "object")
    .map((source, index) => {
      const safeUrl = getSafeUrl(source?.url);
      return {
        id: source.id ?? `source-${index}`,
        name: source.name ?? "Referencia sin nombre",
        organization: source.organization ?? "",
        category: source.category ?? "enciclopedia",
        infoTypes: Array.isArray(source.infoTypes) ? source.infoTypes : [],
        language: source.language ?? "",
        description: source.description ?? "",
        url: safeUrl,
        hostname: getHostname(safeUrl),
        isAvailable: Boolean(safeUrl),
      };
    })
    .filter((source) => source.isAvailable);
}

/* ------------------------------------------------------------------ */
/* Wikipedia                                                            */
/* ------------------------------------------------------------------ */

/** Une la señal externa (cancelación del usuario) con un tiempo límite propio. */
function createRequestSignal(externalSignal, timeoutMs) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onExternalAbort = () => controller.abort();

  if (externalSignal?.aborted) controller.abort();
  else externalSignal?.addEventListener?.("abort", onExternalAbort, { once: true });

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener?.("abort", onExternalAbort);
    },
  };
}

async function requestWikipedia(params, externalSignal) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new ResearchError("offline", "Parece que no hay conexión a internet.");
  }

  const query = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    origin: "*",
    prop: "extracts|info",
    exintro: "1",
    explaintext: "1",
    exchars: "700",
    inprop: "url",
    redirects: "1",
    ...params,
  });

  const request = createRequestSignal(externalSignal, REQUEST_TIMEOUT_MS);
  try {
    let response;
    try {
      response = await fetch(`${WIKIPEDIA_API}?${query}`, { signal: request.signal });
    } catch (error) {
      if (externalSignal?.aborted) throw error; // cancelación del usuario: se propaga tal cual
      if (request.didTimeout()) throw new ResearchError("timeout", "Wikipedia tardó demasiado en responder.", error);
      throw new ResearchError("network", "No fue posible conectar con Wikipedia.", error);
    }

    if (!response?.ok) {
      throw new ResearchError("http", `Wikipedia respondió con un error (código ${response?.status ?? "desconocido"}).`);
    }

    let data;
    try {
      data = await response.json();
    } catch (error) {
      if (externalSignal?.aborted) throw error;
      throw new ResearchError("invalid-response", "Wikipedia devolvió una respuesta que no se pudo leer.", error);
    }

    if (data?.error) {
      throw new ResearchError("http", data.error?.info ?? "Wikipedia no pudo procesar la búsqueda.");
    }

    const pages = data?.query?.pages;
    return Array.isArray(pages) ? pages : Object.values(pages ?? {});
  } finally {
    request.cleanup();
  }
}

function mapWikipediaPages(pages) {
  return (pages ?? [])
    .filter((page) => page && !page.missing && !page.invalid && page.title && page.extract)
    .sort((a, b) => (a.index ?? 99) - (b.index ?? 99))
    .map((page) => ({
      id: String(page.pageid ?? page.title),
      title: page.title,
      extract: stripHtml(page.extract),
      url: getSafeUrl(page?.fullurl) ?? getSafeUrl(buildWikipediaUrl(page?.title ?? "")) ?? "https://es.wikipedia.org/",
    }));
}

/** Busca en Wikipedia: primero el artículo exacto del tema (si existe) y después búsqueda libre. */
export async function fetchWikipedia(query, { signal, preferredTitle } = {}) {
  const results = [];

  if (preferredTitle) {
    try {
      const exact = mapWikipediaPages(await requestWikipedia({ titles: preferredTitle }, signal));
      results.push(...exact);
    } catch (error) {
      if (signal?.aborted || isAbortError(error)) throw error;
      // Una falla del artículo exacto no impide intentar la búsqueda libre.
    }
  }

  if (results.length < MAX_WIKI_RESULTS) {
    const terms = toSearchTerms(query) || query;
    let found = [];
    try {
      found = mapWikipediaPages(
        await requestWikipedia({ generator: "search", gsrsearch: terms, gsrlimit: String(MAX_WIKI_RESULTS) }, signal),
      );
    } catch (error) {
      if (signal?.aborted || isAbortError(error)) throw error;
      throw error;
    }
    for (const page of found) {
      if (results.length >= MAX_WIKI_RESULTS) break;
      if (!results.some((item) => item.id === page.id || item.title === page.title)) results.push(page);
    }
  }

  return results;
}

/* ------------------------------------------------------------------ */
/* Consulta combinada                                                   */
/* ------------------------------------------------------------------ */

/**
 * Responde una pregunta combinando la base curada con Wikipedia.
 * - Si Wikipedia falla pero hay respuesta curada, se devuelve la curada con `wikiError`.
 * - Si Wikipedia falla y no hay respuesta curada, se lanza ResearchError.
 * - Una cancelación (AbortError) se propaga para que el hook la ignore.
 */
export async function researchQuestion(rawQuery, { signal } = {}) {
  const query = sanitizeQuery(rawQuery);
  if (!query) throw new ResearchError("empty-query", "Escribe una pregunta para comenzar.");

  const topic = findLocalTopic(query);
  const localAnswer = toLocalAnswer(topic);

  let wikiResults = [];
  let wikiError = null;
  try {
    wikiResults = await fetchWikipedia(query, { signal, preferredTitle: topic?.wikipediaTitle });
  } catch (error) {
    if (signal?.aborted || isAbortError(error)) throw error;
    wikiError = error instanceof ResearchError ? error : new ResearchError("network", "No fue posible consultar Wikipedia.", error);
  }

  if (!localAnswer && wikiError) throw wikiError;

  return {
    query,
    localAnswer,
    wikiResults,
    wikiError: wikiError ? wikiError.message : null,
    wikipediaSearchUrl: `https://es.wikipedia.org/w/index.php?search=${encodeURIComponent(toSearchTerms(query) || query)}`,
    suggestions: suggestTopics(topic?.id),
  };
}
