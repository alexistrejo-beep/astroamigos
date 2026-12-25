import { PHOTO_SORTS } from "../data/telescopePresetPhotos";

/** Fuentes de imagen permitidas: https:// o imágenes locales en base64 (JPG, PNG, WebP). */
export function isSafeImageSrc(value) {
  if (typeof value !== "string" || !value) return false;
  if (/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(value)) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Convierte fechas (ISO, Date, Timestamp de Firestore, número) a milisegundos. */
export function toMillis(value) {
  if (!value) return 0;
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime() || 0;
  if (typeof value?.toMillis === "function") return value.toMillis();
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

const TELESCOPE_PATTERNS = [
  ["webb", /\b(james\s*webb|jwst|webb)\b/i],
  ["hubble", /\b(hubble|hst)\b/i],
  ["roman", /\b(nancy\s*grace\s*roman|roman\s*space|roman|wfirst)\b/i],
];

/** Intenta adivinar a qué telescopio pertenece una foto por su texto. Devuelve null si no hay pista. */
export function detectTelescopeId(...texts) {
  const text = texts.filter(Boolean).join(" ");
  return TELESCOPE_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
}

/** Ordena: "recent" = más nuevas primero; "featured" = destacadas, después principales, después recientes. */
export function sortPhotos(photos, sort, activeByTelescope = {}) {
  const list = [...(photos ?? [])];
  const byDate = (a, b) => b.createdAt - a.createdAt;
  if (sort !== PHOTO_SORTS.FEATURED) return list.sort(byDate);
  const isActive = (photo) => activeByTelescope?.[photo.telescopeId] === photo.id;
  return list.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(isActive(b)) - Number(isActive(a)) || byDate(a, b));
}

/** Foto principal de un telescopio: la elegida, o la primera destacada, o la más reciente. */
export function resolveActivePhoto(photos, telescopeId, activeByTelescope = {}) {
  const own = (photos ?? []).filter((photo) => photo.telescopeId === telescopeId);
  return (
    own.find((photo) => photo.id === activeByTelescope?.[telescopeId]) ??
    own.find((photo) => photo.featured && photo.source === "preset") ??
    own.find((photo) => photo.featured) ??
    own[0] ??
    null
  );
}

/** "hace 3 min", "hace 2 h", "hace 5 días" o la fecha. */
export function formatRelativeTime(millis, now = Date.now()) {
  if (!millis) return "";
  const seconds = Math.round((now - millis) / 1000);
  if (seconds < 45) return "hace un momento";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 30) return `hace ${days} ${days === 1 ? "día" : "días"}`;
  try {
    return new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric" }).format(new Date(millis));
  } catch {
    return "";
  }
}

export function createPhotoId(prefix = "upload") {
  const random = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${random}`;
}
