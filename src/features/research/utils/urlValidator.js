import { isSafeHttpsUrl as sharedIsSafeHttpsUrl } from "../../../shared/utils/urlValidation";

export const isSafeHttpsUrl = (value) => {
  if (!sharedIsSafeHttpsUrl(value)) return false;
  try {
    const url = new URL(String(value).trim());
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
};

export const isSafeHttpUrl = isSafeHttpsUrl;

/** Devuelve la URL normalizada si es segura; si no, `fallback`. */
export function getSafeUrl(value, fallback = null) {
  if (typeof value !== "string" || !isSafeHttpsUrl(value)) return fallback;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password) return fallback;
    return url.toString();
  } catch {
    return fallback;
  }
}

/** Nombre de dominio legible (sin "www.") o cadena vacía si la URL no es válida. */
export function getHostname(value) {
  const safe = getSafeUrl(value);
  if (!safe) return "";
  try {
    return new URL(safe).hostname?.replace(/^www\./, "") ?? "";
  } catch {
    return "";
  }
}

/** Enlace directo a un artículo de Wikipedia en español a partir de su título. */
export function buildWikipediaUrl(title) {
  const clean = typeof title === "string" ? title.trim() : "";
  if (!clean) return "https://es.wikipedia.org/wiki/Portal:Astronom%C3%ADa";
  return `https://es.wikipedia.org/wiki/${encodeURIComponent(clean.replace(/ /g, "_"))}`;
}
