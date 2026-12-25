import { useEffect, useState } from "react";
import { loadPhotos, savePhotos } from "../services/photoStorage";

export function usePhotos() {
  const [photos, setPhotos] = useState(loadPhotos);
  const [status, setStatus] = useState("success");

  useEffect(() => {
    try {
      savePhotos(photos);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }, [photos]);

  const addPhoto = (photo) => setPhotos((current) => [photo, ...current]);
  return { photos, addPhoto, status };
}
