import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  COMPARE_TARGETS,
  COMPARE_TELESCOPES,
  COMPARE_VIEWS,
  PAIR_EXPLANATIONS,
  telescopePhotos,
} from "../data/telescopePhotos";
import { addTelescopePhoto } from "../services/telescopePhotoStore";
import { fromStorePhoto, isComparableSrc, pairKey, pickMatchingPhoto } from "../utils/comparisonUtils";
import { useDynamicTelescopePhotos } from "./useDynamicTelescopePhotos";

const STORAGE_KEY = "astroamigos.spaceTelescopes.studio.v1";
const TELESCOPE_IDS = COMPARE_TELESCOPES.map((telescope) => telescope.id);
const DEFAULTS = { leftId: "hubble", rightId: "webb", leftPhotoId: "hubble-orion-bar", rightPhotoId: "webb-orion-bar", view: COMPARE_VIEWS.SPLIT };

function readSaved() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || !TELESCOPE_IDS.includes(saved.leftId) || !TELESCOPE_IDS.includes(saved.rightId) || saved.leftId === saved.rightId) return DEFAULTS;
    return { ...DEFAULTS, ...saved, view: Object.values(COMPARE_VIEWS).includes(saved.view) ? saved.view : DEFAULTS.view };
  } catch {
    return DEFAULTS;
  }
}

const otherSide = (side) => (side === "left" ? "right" : "left");

/**
 * Estado del Estudio de comparación entre Hubble, James Webb y Roman.
 *
 * - Fotos: las oficiales de `data/telescopePhotos.js` + las que se suban (aquí, en el selector de
 *   cada telescopio, en la Galería con categoría "Telescopios" o en Firebase). Se renuevan solas.
 * - Al cambiar de telescopio elige automáticamente la foto que mejor encaja con la del otro lado
 *   (mismo encuadre → mismo objeto → la primera).
 * - Cuando llega una foto nueva de un telescopio que se está comparando, la muestra al instante.
 */
export function useTelescopeComparison() {
  const [state, setState] = useState(readSaved);
  const [freshSide, setFreshSide] = useState(null);
  const store = useDynamicTelescopePhotos();

  /* Fotos subidas al almacén compartido (no las precargadas "del" telescopio). */
  const uploaded = useMemo(
    () => store.photos
      .filter((photo) => photo.source !== "preset" && TELESCOPE_IDS.includes(photo.telescopeId) && isComparableSrc(photo.src))
      .map(fromStorePhoto)
      .sort((a, b) => b.createdAt - a.createdAt),
    [store.photos],
  );

  const photosByTelescope = useMemo(() => {
    const map = Object.fromEntries(TELESCOPE_IDS.map((id) => [id, []]));
    for (const photo of [...uploaded, ...telescopePhotos]) {
      if (map[photo.telescopeId] && isComparableSrc(photo.src)) map[photo.telescopeId].push(photo);
    }
    return map;
  }, [uploaded]);

  /* Resolver la foto de cada lado (si la guardada ya no existe, se elige la que mejor encaja). */
  const resolved = useMemo(() => {
    const leftList = photosByTelescope[state.leftId] ?? [];
    const rightList = photosByTelescope[state.rightId] ?? [];
    let left = leftList.find((photo) => photo.id === state.leftPhotoId) ?? null;
    let right = rightList.find((photo) => photo.id === state.rightPhotoId) ?? null;
    if (!left) left = pickMatchingPhoto(leftList, right);
    if (!right) right = pickMatchingPhoto(rightList, left);
    return { left, right, leftList, rightList };
  }, [photosByTelescope, state]);

  /* Persistencia. */
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* sin almacenamiento: la elección vive solo en esta sesión */
    }
  }, [state]);

  /* Renovación: si llega una foto nueva de un telescopio en pantalla, mostrarla. */
  const knownIdsRef = useRef(null);
  useEffect(() => {
    const ids = new Set(uploaded.map((photo) => photo.id));
    const known = knownIdsRef.current;
    knownIdsRef.current = ids;
    if (!known) return; // primera carga: no cambiar nada
    const incoming = uploaded.filter((photo) => !known.has(photo.id));
    if (!incoming.length) return;
    setState((current) => {
      let next = current;
      for (const photo of incoming) {
        if (photo.telescopeId === next.leftId) next = { ...next, leftPhotoId: photo.id };
        else if (photo.telescopeId === next.rightId) next = { ...next, rightPhotoId: photo.id };
      }
      return next;
    });
    const hit = incoming.find((photo) => [state.leftId, state.rightId].includes(photo.telescopeId));
    if (hit) setFreshSide(hit.telescopeId === state.leftId ? "left" : "right");
  }, [uploaded, state.leftId, state.rightId]);

  useEffect(() => {
    if (!freshSide) return undefined;
    const timer = window.setTimeout(() => setFreshSide(null), 4000);
    return () => window.clearTimeout(timer);
  }, [freshSide]);

  /* ---------------- Acciones ---------------- */
  const setTelescope = useCallback((side, telescopeId) => {
    if (!TELESCOPE_IDS.includes(telescopeId)) return;
    setState((current) => {
      const key = `${side}Id`;
      const otherKey = `${otherSide(side)}Id`;
      if (current[key] === telescopeId) return current;
      if (current[otherKey] === telescopeId) {
        // Elegir el telescopio que ya está del otro lado = intercambiar
        return { ...current, leftId: current.rightId, rightId: current.leftId, leftPhotoId: current.rightPhotoId, rightPhotoId: current.leftPhotoId };
      }
      const partner = (photosByTelescope[current[otherKey]] ?? []).find((photo) => photo.id === current[`${otherSide(side)}PhotoId`]);
      const match = pickMatchingPhoto(photosByTelescope[telescopeId] ?? [], partner);
      return { ...current, [key]: telescopeId, [`${side}PhotoId`]: match?.id ?? null };
    });
  }, [photosByTelescope]);

  const choosePair = useCallback((leftId, rightId) => {
    setState((current) => {
      const leftList = photosByTelescope[leftId] ?? [];
      const rightList = photosByTelescope[rightId] ?? [];
      // Buscar un objeto que tengan los dos (preferir encuadre idéntico)
      const aligned = leftList.find((photo) => photo.alignGroup && rightList.some((other) => other.alignGroup === photo.alignGroup));
      const shared = aligned ?? leftList.find((photo) => photo.targetId && rightList.some((other) => other.targetId === photo.targetId));
      const left = shared ?? leftList[0];
      const right = pickMatchingPhoto(rightList, left);
      return { ...current, leftId, rightId, leftPhotoId: left?.id ?? null, rightPhotoId: right?.id ?? null };
    });
  }, [photosByTelescope]);

  const setPhoto = useCallback((side, photoId) => {
    setState((current) => ({ ...current, [`${side}PhotoId`]: photoId }));
  }, []);

  /** Pone ambos lados en el mismo objeto, si los dos telescopios lo tienen. */
  const chooseTarget = useCallback((targetId) => {
    setState((current) => {
      const left = (photosByTelescope[current.leftId] ?? []).find((photo) => photo.targetId === targetId);
      const right = pickMatchingPhoto((photosByTelescope[current.rightId] ?? []).filter((photo) => photo.targetId === targetId), left);
      return { ...current, leftPhotoId: left?.id ?? current.leftPhotoId, rightPhotoId: right?.id ?? current.rightPhotoId };
    });
  }, [photosByTelescope]);

  const swap = useCallback(() => {
    setState((current) => ({ ...current, leftId: current.rightId, rightId: current.leftId, leftPhotoId: current.rightPhotoId, rightPhotoId: current.leftPhotoId }));
  }, []);

  const setView = useCallback((view) => {
    if (Object.values(COMPARE_VIEWS).includes(view)) setState((current) => ({ ...current, view }));
  }, []);

  /** Sube un archivo para el telescopio de ese lado y lo muestra. */
  const uploadPhoto = useCallback(async (side, file, { title = "" } = {}) => {
    const telescopeId = side === "left" ? state.leftId : state.rightId;
    const id = await addTelescopePhoto({ file, telescopeId, title, caption: "Subida desde el Estudio de comparación" });
    setPhoto(side, id);
    return id;
  }, [state.leftId, state.rightId, setPhoto]);

  /** Asigna una URL https:// como nueva foto del telescopio de ese lado. */
  const assignUrl = useCallback(async (side, url, { title = "" } = {}) => {
    const clean = String(url ?? "").trim();
    if (!isComparableSrc(clean) || clean.startsWith("/")) throw new Error("Pega una dirección que empiece con https:// y apunte a una imagen.");
    const telescopeId = side === "left" ? state.leftId : state.rightId;
    const id = await addTelescopePhoto({ src: clean, telescopeId, title: title || "Foto desde URL", caption: "Asignada por URL en el Estudio de comparación" });
    setPhoto(side, id);
    return id;
  }, [state.leftId, state.rightId, setPhoto]);

  /* ---------------- Datos derivados ---------------- */
  const leftTelescope = COMPARE_TELESCOPES.find((telescope) => telescope.id === state.leftId);
  const rightTelescope = COMPARE_TELESCOPES.find((telescope) => telescope.id === state.rightId);
  const explanation = PAIR_EXPLANATIONS[pairKey(state.leftId, state.rightId)] ?? null;
  const sameTarget = resolved.left?.targetId && resolved.left.targetId === resolved.right?.targetId;
  const sameFrame = Boolean(resolved.left?.alignGroup && resolved.left.alignGroup === resolved.right?.alignGroup);
  const target = sameTarget ? COMPARE_TARGETS.find((item) => item.id === resolved.left.targetId) : null;

  const sharedTargets = useMemo(() => {
    const leftTargets = new Set(resolved.leftList.map((photo) => photo.targetId).filter(Boolean));
    return COMPARE_TARGETS.filter((item) => leftTargets.has(item.id) && resolved.rightList.some((photo) => photo.targetId === item.id));
  }, [resolved.leftList, resolved.rightList]);

  return {
    telescopes: COMPARE_TELESCOPES,
    left: { side: "left", telescope: leftTelescope, photo: resolved.left, photos: resolved.leftList },
    right: { side: "right", telescope: rightTelescope, photo: resolved.right, photos: resolved.rightList },
    view: state.view,
    setView,
    setTelescope,
    choosePair,
    setPhoto,
    chooseTarget,
    swap,
    uploadPhoto,
    assignUrl,
    explanation,
    target,
    sameTarget: Boolean(sameTarget),
    sameFrame,
    sharedTargets,
    freshSide,
    uploadedCount: uploaded.length,
    syncMode: store.syncMode,
    storeStatus: store.status,
    clearStoreError: store.clearError,
  };
}
