export const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateImageFile(file) {
  if (!file) return "";
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return "Formato no válido. Usa JPG, PNG o WebP.";
  if (file.size > MAX_IMAGE_SIZE) return "La imagen supera el límite de 8 MB.";
  return "";
}

export function isValidImageUrl(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch { return false; }
}
