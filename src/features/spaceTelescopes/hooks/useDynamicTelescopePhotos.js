import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { PHOTO_SORTS } from "../data/telescopePresetPhotos";
import {
  addTelescopePhoto,
  clearTelescopePhotoError,
  getTelescopePhotosSnapshot,
  removeTelescopePhoto,
  setActiveTelescopePhoto,
  subscribeTelescopePhotos,
  updateTelescopePhoto,
} from "../services/telescopePhotoStore";
import { resolveActivePhoto, sortPhotos } from "../utils/photoUtils";

/**
 * Fotos de telescopios que se renuevan solas.
 *
 * - Sin `telescopeId`: todas las fotos (sección general). Con `telescopeId`: solo las de ese telescopio.
 * - Se actualiza al instante cuando alguien sube o edita una foto aquí, en la Galería
 *   (categoría "Telescopios"), en otra pestaña o en Firebase.
 * - `newCount` cuenta las fotos que llegaron después de abrir la vista o de llamar a `markSeen()`.
 */
export function useDynamicTelescopePhotos({ telescopeId = null, initialSort = PHOTO_SORTS.RECENT, filter = null } = {}) {
  const snapshot = useSyncExternalStore(subscribeTelescopePhotos, getTelescopePhotosSnapshot, getTelescopePhotosSnapshot);
  const [sort, setSort] = useState(initialSort);
  const [seenAt, setSeenAt] = useState(() => Date.now());

  const scoped = useMemo(() => {
    const all = snapshot.photos ?? [];
    const own = telescopeId ? all.filter((photo) => photo.telescopeId === telescopeId) : all;
    return typeof filter === "function" ? own.filter(filter) : own;
  }, [snapshot.photos, telescopeId, filter]);

  const photos = useMemo(() => sortPhotos(scoped, sort, snapshot.activeByTelescope), [scoped, sort, snapshot.activeByTelescope]);

  const newPhotoIds = useMemo(
    () => new Set(scoped.filter((photo) => photo.source !== "preset" && photo.createdAt > seenAt).map((photo) => photo.id)),
    [scoped, seenAt],
  );

  const activePhoto = useMemo(
    () => (telescopeId ? resolveActivePhoto(snapshot.photos, telescopeId, snapshot.activeByTelescope) : null),
    [snapshot.photos, snapshot.activeByTelescope, telescopeId],
  );

  const markSeen = useCallback(() => setSeenAt(Date.now()), []);

  const addPhoto = useCallback(
    async (input) => {
      const id = await addTelescopePhoto({ telescopeId, ...input });
      return id;
    },
    [telescopeId],
  );

  const setActive = useCallback(
    (photoId, targetTelescopeId = telescopeId) => setActiveTelescopePhoto(targetTelescopeId, photoId),
    [telescopeId],
  );

  return {
    photos,
    activePhoto,
    activeByTelescope: snapshot.activeByTelescope,
    sort,
    setSort,
    newCount: newPhotoIds.size,
    isNew: (photoId) => newPhotoIds.has(photoId),
    markSeen,
    addPhoto,
    updatePhoto: updateTelescopePhoto,
    setActive,
    removePhoto: removeTelescopePhoto,
    syncMode: snapshot.syncMode,
    status: snapshot.status,
    clearError: clearTelescopePhotoError,
  };
}
