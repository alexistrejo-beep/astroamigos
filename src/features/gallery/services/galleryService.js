import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { firestore, isFirebaseConfigured, storage } from "./firebaseConfig";
import { mockPhotos } from "../data/mockPhotos";

const LOCAL_KEY = "astroamigos-gallery";
const COLLECTION = "gallery_photos";

function normalizeTimestamp(value) {
  if (value instanceof Timestamp) return value.toDate();
  if (typeof value === "string") return new Date(value);
  return value ? new Date(value) : null;
}

function normalize(photo) {
  const createdAt = normalizeTimestamp(photo.createdAt);
  return {
    ...photo,
    id: String(photo.id),
    image: photo.imageUrl || photo.image || "",
    imageUrl: photo.imageUrl || photo.image || "",
    author: photo.author || photo.userName || "",
    origin: photo.origin || (isFirebaseConfigured ? "comunidad remota" : "local-demo"),
    createdAt,
  };
}

function readLocal() {
  try {
    const stored = JSON.parse(localStorage.getItem(LOCAL_KEY));
    return Array.isArray(stored) ? stored : mockPhotos.map((photo) => ({ ...photo, origin: "local-demo" }));
  } catch {
    return mockPhotos.map((photo) => ({ ...photo, origin: "local-demo" }));
  }
}

function writeLocal(photos) { localStorage.setItem(LOCAL_KEY, JSON.stringify(photos)); }

export function getGallerySource() {
  return isFirebaseConfigured ? "remoto (Firebase)" : "local-demo: configura Firebase";
}

export function subscribeGalleryPhotos(onData, onError) {
  if (!isFirebaseConfigured) {
    const photos = readLocal();
    onData(photos.map(normalize));
    return () => {};
  }
  const galleryQuery = query(collection(firestore, COLLECTION), orderBy("createdAt", "desc"), limit(200));
  return onSnapshot(galleryQuery, (snapshot) => {
    onData(snapshot.docs.map((item) => normalize({ id: item.id, ...item.data() })));
  }, onError);
}

export async function fetchGalleryPhotos() {
  if (!isFirebaseConfigured) return readLocal().map(normalize);
  const galleryQuery = query(collection(firestore, COLLECTION), orderBy("createdAt", "desc"), limit(200));
  const snapshot = await getDocs(galleryQuery);
  return snapshot.docs.map((item) => normalize({ id: item.id, ...item.data() }));
}

export async function createGalleryPhoto(input, file, onProgress = () => {}) {
  const readFileAsDataUrl = (selectedFile) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("No se pudo leer el archivo seleccionado."));
    reader.readAsDataURL(selectedFile);
  });

  if (!isFirebaseConfigured) {
    const imageUrl = file ? await readFileAsDataUrl(file) : (input.imageUrl || "");
    if (!imageUrl) throw new Error("Seleccioná un archivo o ingresá una URL de imagen.");
    onProgress("guardando");
    const photo = normalize({
      id: `local-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
      ...input,
      image: imageUrl,
      imageUrl,
      origin: "comunidad local",
      createdAt: new Date().toISOString(),
    });
    const photos = readLocal();
    writeLocal([photo, ...photos]);
    onProgress("publicada");
    return photo;
  }
  if (!file) throw new Error("Firebase Storage requiere seleccionar un archivo de imagen.");

  onProgress("subiendo");
  const extension = (file.name.split(".").pop() || "jpg").toLowerCase();
  const storagePath = `gallery/photos/${crypto.randomUUID()}.${extension}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file, { contentType: file.type });
  const imageUrl = await getDownloadURL(storageRef);

  onProgress("guardando");
  const documentRef = doc(collection(firestore, COLLECTION));
  await setDoc(documentRef, {
    title: input.title,
    category: input.category,
    author: input.author,
    userName: input.author,
    imageUrl,
    storagePath,
    captureDate: input.date || null,
    date: input.date || null,
    location: input.location || "",
    equipment: input.equipment || "",
    camera: input.camera || "",
    exposure: input.exposure || "",
    isoGain: input.isoGain || "",
    filters: input.filters || "",
    skyLevel: input.skyLevel || "",
    opticalType: input.opticalType || "",
    aperture: input.aperture || "",
    mount: input.mount || "",
    accessories: input.accessories || "",
    notes: input.description || "",
    description: input.description || "",
    origin: "comunidad remota",
    createdAt: serverTimestamp(),
  });
  onProgress("publicada");
  return normalize({ id: documentRef.id, title: input.title, category: input.category, author: input.author, imageUrl, storagePath });
}

export async function updateGalleryPhoto() {
  throw new Error("La actualización no está habilitada.");
}

async function fromLocalDelete(id) {
  writeLocal(readLocal().filter((photo) => photo.id !== id));
}

export async function deleteGalleryPhoto(id) {
  if (!isFirebaseConfigured) return fromLocalDelete(id);
  throw new Error("La eliminación no está habilitada.");
}
