import { useCallback, useEffect, useState } from "react";
import {
  createGalleryPhoto,
  deleteGalleryPhoto,
  fetchGalleryPhotos,
  getGallerySource,
  subscribeGalleryPhotos,
  updateGalleryPhoto,
} from "../services/galleryService";

export function useGallery() {
  const [photos, setPhotos] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [source] = useState(getGallerySource);

  const refresh = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const items = await fetchGalleryPhotos();
      setPhotos(items);
      setStatus(items.length ? "success" : "empty");
    } catch (requestError) {
      setError(requestError.message || "No se pudo cargar la galería.");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    setStatus("loading");
    setError("");
    let unsubscribe;
    try {
      unsubscribe = subscribeGalleryPhotos(
        (items) => {
          setPhotos(items);
          setStatus(items.length ? "success" : "empty");
        },
        (requestError) => {
          setError(requestError.message || "No se pudo acceder a Firebase.");
          setStatus("error");
        },
      );
    } catch (requestError) {
      setError(requestError.message || "No se pudo iniciar Firebase.");
      setStatus("error");
    }
    return () => unsubscribe?.();
  }, []);

  const createPhoto = async (input, file, onProgress) => {
    const photo = await createGalleryPhoto(input, file, onProgress);
    setPhotos((current) => [photo, ...current]);
    setStatus("success");
    return photo;
  };

  const updatePhoto = async (id, changes) => {
    const photo = await updateGalleryPhoto(id, changes);
    setPhotos((current) => current.map((item) => item.id === id ? photo : item));
  };

  const deletePhoto = async (id) => {
    await deleteGalleryPhoto(id);
    setPhotos((current) => {
      const next = current.filter((item) => item.id !== id);
      if (!next.length) setStatus("empty");
      return next;
    });
  };

  return { photos, status, error, source, refresh, createPhoto, updatePhoto, deletePhoto };
}
