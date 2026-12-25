// Persistencia segura en localStorage para marcas y catálogo propio.
// Nunca lanza al leer: ante JSON corrupto guarda una copia de respaldo y devuelve el fallback.

export const MARKS_KEY = "astroamigos:mySkyMarks";
export const CUSTOM_CATALOG_KEY = "astroamigos:mySkyCatalog";
const SCHEMA_VERSION = 1;

function storage() {
  try { return typeof window !== "undefined" ? window.localStorage : null; }
  catch { return null; } // acceso bloqueado (modo privado estricto, iframes, etc.)
}

/**
 * Lee una lista versionada { version, items }. Acepta también un array plano.
 * @returns {{ items: any[], recovered: boolean, error: string }}
 */
export function readList(key, isValidItem) {
  const store = storage();
  if (!store) return { items: [], recovered: false, error: "Este navegador no permite guardar datos locales." };
  let raw = null;
  try {
    raw = store.getItem(key);
    if (!raw) return { items: [], recovered: false, error: "" };
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.items) ? parsed.items : null;
    if (!list) throw new Error("Formato desconocido");
    const items = list.filter((item) => {
      try { return isValidItem(item); } catch { return false; }
    });
    return { items, recovered: items.length !== list.length, error: "" };
  } catch {
    try { if (raw) store.setItem(`${key}:respaldo-corrupto`, raw); } catch { /* sin espacio para respaldo */ }
    return { items: [], recovered: true, error: "" };
  }
}

/** Escribe una lista versionada. Lanza un Error legible si no se pudo guardar. */
export function writeList(key, items) {
  const store = storage();
  if (!store) throw new Error("Este navegador no permite guardar datos locales.");
  try {
    store.setItem(key, JSON.stringify({ version: SCHEMA_VERSION, savedAt: new Date().toISOString(), items }));
  } catch {
    throw new Error("No se pudo guardar en este navegador (almacenamiento lleno o bloqueado).");
  }
}

const isFiniteOrNull = (value) => value === null || value === undefined || Number.isFinite(value);

export const isValidMark = (item) => typeof item?.key === "string" && typeof item?.name === "string" && typeof item?.markedAt === "string";

export const isValidCustomObject = (item) =>
  typeof item?.code === "string" && /^[A-Z]{2}-\d{2,}$/.test(item.code) &&
  typeof item?.name === "string" && item.name.trim().length > 0 &&
  Number.isFinite(item?.ra) && Number.isFinite(item?.dec) && isFiniteOrNull(item?.mag);
