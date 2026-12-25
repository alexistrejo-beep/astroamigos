/** Utilidades de texto para comparar preguntas sin importar acentos ni signos. */

const MAX_QUERY_LENGTH = 200;

const STOPWORDS = new Set([
  "que", "son", "es", "los", "las", "el", "la", "lo", "un", "una", "unos", "unas", "de", "del", "en",
  "hay", "como", "cuantas", "cuantos", "cuanto", "cuanta", "cual", "cuales", "se", "llaman", "llama",
  "estoy", "mirando", "veo", "ver", "por", "para", "y", "o", "a", "al", "mi", "me", "existe", "existen",
  "otros", "otras", "otro", "otra", "puedo", "donde", "cuando", "quien", "esta", "este", "eso", "esa",
]);

/** Minúsculas, sin tildes ni signos, espacios simples. */
export function normalizeText(value = "") {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Limpia la pregunta del usuario: recorta, colapsa espacios y limita el largo. */
export function sanitizeQuery(value = "") {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH);
}

/**
 * Convierte una pregunta natural en términos de búsqueda para Wikipedia.
 * "¿Qué son los agujeros negros?" → "agujeros negros"
 */
export function toSearchTerms(value = "") {
  const words = sanitizeQuery(value)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const meaningful = words.filter((word) => !STOPWORDS.has(normalizeText(word)));
  return (meaningful.length ? meaningful : words).join(" ");
}

/** Quita etiquetas HTML residuales de un fragmento externo. */
export function stripHtml(value = "") {
  return String(value ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}
