/**
 * Almacén central de fotos de telescopios (patrón "external store").
 *
 * Une cuatro fuentes en una sola lista reactiva:
 *   1. preset  → fotos precargadas (data/telescopePresetPhotos.js)
 *   2. upload  → fotos subidas en este navegador (localStorage)
 *   3. remote  → fotos en Firebase, si está configurado (tiempo real)
 *   4. gallery → fotos de la Galería con categoría "Telescopios" (solo lectura)
 *
 * Cualquier cambio (subida, edición, foto principal, otra pestaña, Firebase o la Galería)
 * vuelve a construir la lista y avisa a todos los componentes suscritos.
 */
import { presetTelescopePhotos } from "../data/telescopePresetPhotos";
import { fileToCompressedDataUrl, validateTelescopeImage } from "../utils/imageProcessing";
import { createPhotoId, detectTelescopeId, isSafeImageSrc, toMillis } from "../utils/photoUtils";
import { subscribeGalleryTelescopePhotos } from "./galleryPhotoBridge";
import {
  isRemoteEnabled,
  saveRemoteActive,
  subscribeRemoteActive,
  subscribeRemotePhotos,
  updateRemotePhoto,
  uploadRemotePhoto,
} from "./telescopePhotoRemote";

const STORAGE_KEY = "astroamigos.spaceTelescopes.photos.v1";
export const TELESCOPE_PHOTO_ADDED_EVENT = "astroamigos:telescope-photo-added";

const TEXT_LIMITS = { title: 80, caption: 220, note: 600 };
const EDITABLE_FIELDS = ["title", "caption", "note", "featured", "telescopeId"];
const hasWindow = typeof window !== "undefined";

/* ------------------------------------------------------------------ */
/* Persistencia local                                                   */
/* ------------------------------------------------------------------ */

const emptyLocal = () => ({ uploads: [], overrides: {}, activeByTelescope: {} });
const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function readLocal() {
  if (!hasWindow) return emptyLocal();
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    return {
      uploads: Array.isArray(parsed?.uploads) ? parsed.uploads.filter((photo) => photo?.id && isSafeImageSrc(photo.src)) : [],
      overrides: isPlainObject(parsed?.overrides) ? parsed.overrides : {},
      activeByTelescope: isPlainObject(parsed?.activeByTelescope) ? parsed.activeByTelescope : {},
    };
  } catch {
    return emptyLocal();
  }
}

function writeLocal(next) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (error) {
    const isQuota = error?.name === "QuotaExceededError" || error?.code === 22;
    throw new Error(
      isQuota
        ? "No queda espacio en el almacenamiento del navegador. Quita alguna foto subida o configura Firebase."
        : "No se pudo guardar en este navegador (¿modo privado?).",
    );
  }
}

/* ------------------------------------------------------------------ */
/* Estado en memoria                                                    */
/* ------------------------------------------------------------------ */

let local = readLocal();
let remotePhotos = [];
let remoteActive = {};
let galleryPhotos = [];
let status = { gallery: "connecting", remote: isRemoteEnabled ? "connecting" : "off", error: "" };

const listeners = new Set();
let stopExternal = null;

const normalizePreset = (photo) => ({ ...photo, note: "", source: "preset", createdAt: toMillis(photo.createdAt), removable: false });

const normalizeUpload = (photo) => ({ note: "", caption: "", credit: "Subida en este navegador", featured: false, ...photo, source: "upload", removable: true });

const normalizeRemote = (photo) => ({
  id: photo.id,
  remoteId: photo.remoteId,
  telescopeId: photo.telescopeId ?? null,
  src: photo.imageUrl ?? "",
  title: photo.title || "Foto sin título",
  caption: photo.caption ?? "",
  note: photo.note ?? "",
  featured: Boolean(photo.featured),
  credit: "Comunidad AstroAmigos",
  source: "remote",
  createdAt: toMillis(photo.createdAt) || Date.now(), // serverTimestamp pendiente → ahora
  removable: false,
});

const normalizeGallery = (photo) => ({
  id: `gallery-${photo.id}`,
  telescopeId: detectTelescopeId(photo.title, photo.description, photo.equipment),
  src: photo.imageUrl || photo.image || "",
  title: photo.title || "Foto de la Galería",
  caption: photo.description ?? "",
  note: "",
  featured: false,
  credit: photo.author ? `Galería · ${photo.author}` : "Galería AstroAmigos",
  source: "gallery",
  createdAt: toMillis(photo.createdAt) || toMillis(photo.captureDate || photo.date),
  removable: false,
});

function applyOverride(photo) {
  const override = local.overrides[photo.id];
  if (!override) return photo;
  const next = { ...photo };
  for (const field of EDITABLE_FIELDS) if (field in override) next[field] = override[field];
  return next;
}

function buildSnapshot() {
  const photos = [
    ...presetTelescopePhotos.map(normalizePreset),
    ...local.uploads.map(normalizeUpload),
    ...remotePhotos,
    ...galleryPhotos,
  ]
    .map(applyOverride)
    .filter((photo) => photo.id && isSafeImageSrc(photo.src));

  return {
    photos,
    activeByTelescope: { ...local.activeByTelescope, ...(isRemoteEnabled ? remoteActive : {}) },
    syncMode: isRemoteEnabled ? "firebase" : "local",
    status: { ...status },
  };
}

let snapshot = buildSnapshot();

function emit() {
  snapshot = buildSnapshot();
  listeners.forEach((listener) => {
    try {
      listener();
    } catch (error) {
      console.error("[AstroAmigos · Telescopios] Error en un suscriptor de fotos", error);
    }
  });
}

function commitLocal(next) {
  writeLocal(next); // si falla, lanza y el estado no cambia
  local = next;
  emit();
}

function setError(message) {
  status = { ...status, error: message };
  emit();
}

/* ------------------------------------------------------------------ */
/* Fuentes externas: otras pestañas, Galería, Firebase, eventos         */
/* ------------------------------------------------------------------ */

/* Escuchas permanentes (desde que se carga el módulo): así no se pierde una foto
   subida desde otro módulo o pestaña aunque la sección Telescopios no esté abierta. */
if (hasWindow) {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    local = readLocal();
    emit();
  });
  window.addEventListener(TELESCOPE_PHOTO_ADDED_EVENT, (event) => {
    addTelescopePhoto(event?.detail ?? {}).catch((error) => setError(error?.message ?? "No se pudo agregar la foto."));
  });
}

/* Suscripciones a Galería y Firebase: solo mientras algún componente esté mirando. */
function startExternalSources() {
  const cleanups = [];

  cleanups.push(
    subscribeGalleryTelescopePhotos(
      (photos) => {
        galleryPhotos = photos.map(normalizeGallery);
        status = { ...status, gallery: "ok" };
        emit();
      },
      () => {
        status = { ...status, gallery: "error" };
        emit();
      },
    ),
  );

  if (isRemoteEnabled) {
    const onRemoteError = (error) => {
      status = { ...status, remote: "error", error: error?.message ?? "No se pudo conectar con Firebase." };
      emit();
    };
    cleanups.push(
      subscribeRemotePhotos((photos) => {
        remotePhotos = photos.map(normalizeRemote);
        status = { ...status, remote: "ok" };
        emit();
      }, onRemoteError),
      subscribeRemoteActive((active) => {
        remoteActive = isPlainObject(active) ? active : {};
        emit();
      }, onRemoteError),
    );
  }

  return () => cleanups.forEach((cleanup) => {
    try {
      cleanup?.();
    } catch {
      /* ignorar */
    }
  });
}

/* ------------------------------------------------------------------ */
/* API para useSyncExternalStore                                         */
/* ------------------------------------------------------------------ */

export function subscribeTelescopePhotos(listener) {
  listeners.add(listener);
  if (listeners.size === 1) stopExternal = startExternalSources();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stopExternal?.();
      stopExternal = null;
    }
  };
}

export const getTelescopePhotosSnapshot = () => snapshot;

/* ------------------------------------------------------------------ */
/* Acciones                                                             */
/* ------------------------------------------------------------------ */

function cleanText(value, field) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, TEXT_LIMITS[field] ?? 200);
}

function sanitizeChanges(changes = {}) {
  const clean = {};
  for (const field of ["title", "caption"]) if (field in changes) clean[field] = cleanText(changes[field], field);
  if ("note" in changes) clean.note = String(changes.note ?? "").trim().slice(0, TEXT_LIMITS.note);
  if ("featured" in changes) clean.featured = Boolean(changes.featured);
  if ("telescopeId" in changes) clean.telescopeId = changes.telescopeId || null;
  return clean;
}

/**
 * Agrega una foto. Acepta { file } (archivo del usuario) o { src } (URL https ya subida, p. ej. desde la Galería).
 * Opciones: telescopeId, title, caption, note, featured, makeActive.
 * Devuelve el id de la nueva foto.
 */
export async function addTelescopePhoto({ file, src, telescopeId = null, title = "", caption = "", note = "", featured = false, makeActive = false } = {}) {
  const meta = { telescopeId, ...sanitizeChanges({ title, caption, note, featured }) };
  meta.title ||= file?.name?.replace(/\.[^.]+$/, "") || "Foto nueva";

  if (file) {
    const problem = validateTelescopeImage(file);
    if (problem) throw new Error(problem);

    if (isRemoteEnabled) {
      const remoteId = await uploadRemotePhoto(file, meta);
      if (makeActive && telescopeId) await setActiveTelescopePhoto(telescopeId, `remote-${remoteId}`);
      return `remote-${remoteId}`;
    }
    src = await fileToCompressedDataUrl(file);
  }

  if (!isSafeImageSrc(src)) throw new Error("La imagen no es válida o no usa https://.");

  const photo = { id: createPhotoId(), src, credit: "Subida en este navegador", createdAt: Date.now(), ...meta };
  const next = { ...local, uploads: [photo, ...local.uploads] };
  if (makeActive && telescopeId) next.activeByTelescope = { ...local.activeByTelescope, [telescopeId]: photo.id };
  commitLocal(next);
  return photo.id;
}

/** Edita título, pie de foto, nota, destacado o telescopio asignado. */
export async function updateTelescopePhoto(id, changes) {
  const clean = sanitizeChanges(changes);
  if (!id || !Object.keys(clean).length) return;

  if (local.uploads.some((photo) => photo.id === id)) {
    commitLocal({ ...local, uploads: local.uploads.map((photo) => (photo.id === id ? { ...photo, ...clean } : photo)) });
    return;
  }

  commitLocal({ ...local, overrides: { ...local.overrides, [id]: { ...local.overrides[id], ...clean } } });
  const remote = remotePhotos.find((photo) => photo.id === id);
  if (remote) await updateRemotePhoto(remote.remoteId, clean).catch((error) => setError(`Guardado solo en este navegador: ${error.message}`));
}

/** Define la foto principal de un telescopio. */
export async function setActiveTelescopePhoto(telescopeId, photoId) {
  if (!telescopeId) return;
  const activeByTelescope = { ...local.activeByTelescope, [telescopeId]: photoId };
  commitLocal({ ...local, activeByTelescope });
  if (isRemoteEnabled) {
    await saveRemoteActive({ ...remoteActive, [telescopeId]: photoId }).catch((error) => setError(`Guardado solo en este navegador: ${error.message}`));
  }
}

/** Quita una foto subida localmente (las precargadas, remotas y de la Galería no se borran desde aquí). */
export function removeTelescopePhoto(id) {
  if (!local.uploads.some((photo) => photo.id === id)) throw new Error("Solo se pueden quitar las fotos subidas en este navegador.");
  const activeByTelescope = Object.fromEntries(Object.entries(local.activeByTelescope).filter(([, value]) => value !== id));
  const { [id]: _removed, ...overrides } = local.overrides;
  commitLocal({ uploads: local.uploads.filter((photo) => photo.id !== id), overrides, activeByTelescope });
}

export function clearTelescopePhotoError() {
  if (status.error) setError("");
}

/**
 * Forma recomendada para que OTRO módulo (p. ej. un formulario de subida) avise de una foto nueva
 * sin importar este store: dispara un evento de ventana que el store escucha.
 */
export function notifyTelescopePhotoAdded(detail) {
  if (hasWindow) window.dispatchEvent(new CustomEvent(TELESCOPE_PHOTO_ADDED_EVENT, { detail }));
}
