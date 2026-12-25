import { isSafeImageSrc, toMillis } from "./photoUtils";

/** Clave estable de un par de telescopios (orden alfabético): "hubble|webb". */
export const pairKey = (a, b) => [a, b].sort().join("|");

/** Fuentes válidas para el comparador: https://, base64 de imagen o ruta local de /public ("/telescopios/x.jpg"). */
export function isComparableSrc(value) {
  if (typeof value !== "string" || !value) return false;
  if (/^\/(?!\/)[\w\-./%]+\.(jpe?g|png|webp|avif|gif)$/i.test(value)) return true;
  return isSafeImageSrc(value);
}

/** Convierte una foto del almacén compartido (subida, galería, Firebase) al formato del comparador. */
export function fromStorePhoto(photo) {
  const millis = toMillis(photo.createdAt);
  return {
    id: photo.id,
    telescopeId: photo.telescopeId,
    targetId: null,
    title: photo.title || "Foto subida",
    caption: photo.caption || photo.note || "",
    year: millis ? new Date(millis).getFullYear() : null,
    instrument: null,
    aspectRatio: null,
    credit: photo.credit || (photo.source === "gallery" ? "Galería de AstroAmigos" : "Subida por la comunidad"),
    license: null,
    src: photo.src,
    sourceUrl: null,
    uploaded: true,
    createdAt: millis,
  };
}

/**
 * Elige la mejor foto de una lista para acompañar a `partner`:
 * 1) mismo encuadre (alignGroup) → 2) mismo objeto (targetId) → 3) la primera disponible.
 */
export function pickMatchingPhoto(photos, partner) {
  if (!photos.length) return null;
  if (partner?.alignGroup) {
    const aligned = photos.find((photo) => photo.alignGroup === partner.alignGroup);
    if (aligned) return aligned;
  }
  if (partner?.targetId) {
    const sameTarget = photos.find((photo) => photo.targetId === partner.targetId && !photo.uploaded);
    if (sameTarget) return sameTarget;
  }
  return photos.find((photo) => !photo.uploaded) ?? photos[0];
}

/** Proporción del marco del comparador: la de la foto alineada o una intermedia razonable. */
export function frameRatioFor(a, b) {
  const sameFrame = a?.alignGroup && a.alignGroup === b?.alignGroup;
  const base = sameFrame ? a.aspectRatio : a?.aspectRatio ?? b?.aspectRatio;
  const ratio = Number(base) || 4 / 3;
  return Math.min(1.8, Math.max(0.9, ratio));
}
