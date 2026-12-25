/** Validación y compresión de fotos subidas desde archivo. */

export const MAX_UPLOAD_SIZE = 8 * 1024 * 1024; // igual que la Galería
export const ALLOWED_UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.82;

/** Devuelve un mensaje de error o "" si el archivo es válido. */
export function validateTelescopeImage(file) {
  if (!file) return "Elige una imagen.";
  if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) return "Formato no válido. Usa JPG, PNG o WebP.";
  if (file.size > MAX_UPLOAD_SIZE) return "La imagen supera el límite de 8 MB.";
  return "";
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("No se pudo leer la imagen. ¿Está dañada?"));
    image.src = url;
  });
}

/**
 * Reduce la imagen a 1280 px como máximo y la convierte a JPEG en base64.
 * Así una foto ocupa ~150–300 KB en localStorage en lugar de varios MB.
 */
export async function fileToCompressedDataUrl(file, { maxDimension = MAX_DIMENSION, quality = JPEG_QUALITY } = {}) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth || 1, image.naturalHeight || 1));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Tu navegador no permite procesar imágenes.");
    context.fillStyle = "#050816"; // fondo para PNG con transparencia
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
