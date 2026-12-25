/**
 * Sincronización remota (Firebase) de las fotos de telescopios.
 * Reutiliza la conexión que ya configura la Galería (solo se importa, no se modifica).
 * Si faltan las variables VITE_FIREBASE_* todo funciona en modo local y estas funciones no se usan.
 */
import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { firestore, isFirebaseConfigured, storage } from "../../gallery/services/firebaseConfig";

const PHOTOS_COLLECTION = "telescope_photos";
const SETTINGS_DOC = ["telescope_photo_settings", "active"];

export const isRemoteEnabled = Boolean(isFirebaseConfigured && firestore && storage);

/** Escucha en tiempo real las fotos remotas. Devuelve la función para dejar de escuchar. */
export function subscribeRemotePhotos(onData, onError) {
  if (!isRemoteEnabled) return () => {};
  const photosQuery = query(collection(firestore, PHOTOS_COLLECTION), orderBy("createdAt", "desc"));
  return onSnapshot(
    photosQuery,
    (snapshot) => onData(snapshot.docs.map((item) => ({ id: `remote-${item.id}`, remoteId: item.id, ...item.data() }))),
    onError,
  );
}

/** Escucha qué foto es la principal de cada telescopio. */
export function subscribeRemoteActive(onData, onError) {
  if (!isRemoteEnabled) return () => {};
  return onSnapshot(doc(firestore, ...SETTINGS_DOC), (snapshot) => onData(snapshot.data()?.activeByTelescope ?? {}), onError);
}

/** Sube el archivo a Storage y crea su ficha en Firestore. */
export async function uploadRemotePhoto(file, meta) {
  if (!isRemoteEnabled) throw new Error("Firebase no está configurado.");
  const extension = (file.name?.split(".").pop() || "jpg").toLowerCase();
  const storagePath = `spaceTelescopes/photos/${crypto.randomUUID()}.${extension}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file, { contentType: file.type });
  const imageUrl = await getDownloadURL(storageRef);

  const documentRef = doc(collection(firestore, PHOTOS_COLLECTION));
  await setDoc(documentRef, {
    telescopeId: meta.telescopeId ?? null,
    imageUrl,
    storagePath,
    title: meta.title ?? "",
    caption: meta.caption ?? "",
    note: meta.note ?? "",
    featured: Boolean(meta.featured),
    createdAt: serverTimestamp(),
  });
  return documentRef.id;
}

/** Guarda cambios de título, pie, nota, destacado o telescopio. */
export async function updateRemotePhoto(remoteId, changes) {
  if (!isRemoteEnabled || !remoteId) return;
  await updateDoc(doc(firestore, PHOTOS_COLLECTION, remoteId), changes);
}

export async function saveRemoteActive(activeByTelescope) {
  if (!isRemoteEnabled) return;
  await setDoc(doc(firestore, ...SETTINGS_DOC), { activeByTelescope }, { merge: true });
}
