import { mockPhotos } from "../data/mockPhotos";

const KEY = "astroamigos-gallery";

export function loadPhotos() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : mockPhotos;
  } catch {
    return mockPhotos;
  }
}

export function savePhotos(photos) {
  localStorage.setItem(KEY, JSON.stringify(photos));
}
