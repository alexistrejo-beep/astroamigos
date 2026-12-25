/**
 * Puente de solo lectura con la Galería: toma las fotos de categoría "Telescopios"
 * para que aparezcan aquí automáticamente cuando alguien las sube desde el formulario de la Galería.
 * No escribe nada en la Galería.
 */
import { subscribeGalleryPhotos } from "../../gallery/services/galleryService";

export const GALLERY_TELESCOPE_CATEGORY = "Telescopios";

export function subscribeGalleryTelescopePhotos(onData, onError) {
  try {
    return subscribeGalleryPhotos(
      (photos) => onData((Array.isArray(photos) ? photos : []).filter((photo) => photo?.category === GALLERY_TELESCOPE_CATEGORY)),
      onError,
    ) ?? (() => {});
  } catch (error) {
    onError?.(error);
    return () => {};
  }
}
