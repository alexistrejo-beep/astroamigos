import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { computeSkyScene, skyPhaseFromSun } from "../services/skyEphemeris";
import { angularDistance, clamp, compassFromAzimuth, normalizeAzimuth } from "../utils/skyCoordinates";

export const FOV_MIN = 8;
export const FOV_MAX = 140;
const ALT_MIN = -20;
const ALT_MAX = 90;

const initialView = (hemisphere) => ({ az: hemisphere === "Norte" ? 0 : 180, alt: 40, fov: 95 });

/**
 * Estado del mini Stellarium: escena calculada (objetos con acimut/altura),
 * vista (dirección de la mira + zoom), selección y objeto bajo la mira.
 */
export function useSkyDome({ location, hemisphere, date, customObjects }) {
  const [view, setViewState] = useState(() => initialView(hemisphere));
  const [selectedKey, setSelectedKey] = useState(null);
  const animationRef = useRef(0);

  // Al cambiar de ubicación u hemisferio la mira vuelve a mirar hacia el polo visible del ecuador
  // (sur en el hemisferio Sur, norte en el Norte), como al salir al patio.
  useEffect(() => {
    cancelAnimationFrame(animationRef.current);
    setViewState(initialView(hemisphere));
  }, [location?.id, hemisphere]);

  const sceneState = useMemo(() => {
    if (!location) return { status: "idle", scene: null, error: "" };
    try {
      const scene = computeSkyScene({ date, location, customObjects });
      return { status: scene.objects.length ? "success" : "empty", scene, error: "" };
    } catch (error) {
      return { status: "error", scene: null, error: error?.message || "No se pudo calcular el cielo." };
    }
  }, [date, location, customObjects]);

  const setView = useCallback((updater) => {
    cancelAnimationFrame(animationRef.current);
    setViewState((current) => {
      const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
      return {
        az: normalizeAzimuth(next.az),
        alt: clamp(next.alt, ALT_MIN, ALT_MAX),
        fov: clamp(next.fov, FOV_MIN, FOV_MAX),
      };
    });
  }, []);

  const pan = useCallback((dAz, dAlt) => setView((v) => ({ ...v, az: v.az + dAz, alt: v.alt + dAlt })), [setView]);
  const zoom = useCallback((factor) => setView((v) => ({ ...v, fov: v.fov * factor })), [setView]);

  const animateTo = useCallback((target) => {
    cancelAnimationFrame(animationRef.current);
    let from = null;
    const start = performance.now();
    const duration = 650;
    const step = (now) => {
      setViewState((current) => {
        if (!from) from = current;
        const t = clamp((now - start) / duration, 0, 1);
        const ease = 1 - (1 - t) ** 3;
        const dAz = ((((target.az ?? from.az) - from.az) % 360) + 540) % 360 - 180; // camino corto
        return {
          az: normalizeAzimuth(from.az + dAz * ease),
          alt: clamp(from.alt + ((target.alt ?? from.alt) - from.alt) * ease, ALT_MIN, ALT_MAX),
          fov: clamp(from.fov + ((target.fov ?? from.fov) - from.fov) * ease, FOV_MIN, FOV_MAX),
        };
      });
      if (now - start < duration) animationRef.current = requestAnimationFrame(step);
    };
    animationRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => () => cancelAnimationFrame(animationRef.current), []);

  const objects = sceneState.scene?.objects ?? [];
  const objectsByKey = useMemo(() => new Map(objects.map((item) => [item.key, item])), [objects]);
  const selected = selectedKey ? objectsByKey.get(selectedKey) ?? null : null;

  const lookAt = useCallback((az, alt, fov) => {
    animateTo({ az, alt: clamp(alt, ALT_MIN + 5, ALT_MAX), fov });
  }, [animateTo]);

  /** Centra la mira en un objeto por clave y lo selecciona. Devuelve el objeto o null. */
  const focusKey = useCallback((key, { fov } = {}) => {
    const target = objectsByKey.get(key);
    if (!target) return null;
    setSelectedKey(key);
    lookAt(target.az, target.alt, fov ?? Math.min(view.fov, 60));
    return target;
  }, [objectsByKey, lookAt, view.fov]);

  // Objeto bajo la mira: el más cercano al centro dentro de un radio que crece con el campo visual.
  const underReticle = useMemo(() => {
    const radius = Math.max(1.2, view.fov * 0.035);
    let best = null;
    let bestDistance = Infinity;
    for (const item of objects) {
      if (item.alt < -1) continue;
      const distance = angularDistance(view.az, view.alt, item.az, item.alt);
      if (distance < radius && distance < bestDistance) { best = item; bestDistance = distance; }
    }
    return best ? { ...best, distance: bestDistance } : null;
  }, [objects, view]);

  const sunAlt = sceneState.scene?.sun?.alt;
  const visiblePlanets = useMemo(
    // Sobre el horizonte y con cielo suficientemente oscuro (Venus/Júpiter ya brillan en crepúsculo civil).
    () => objects.filter((item) => item.kind === "planet" && item.alt > 0 &&
      Number.isFinite(sunAlt) && (sunAlt < -8 || (sunAlt < -2 && (item.mag ?? 9) < -1.5))),
    [objects, sunAlt],
  );

  return {
    status: sceneState.status,
    error: sceneState.error,
    scene: sceneState.scene,
    objects,
    objectsByKey,
    view,
    setView,
    pan,
    zoom,
    lookAt,
    focusKey,
    selected,
    selectedKey,
    setSelectedKey,
    underReticle,
    center: { az: view.az, alt: view.alt, compass: compassFromAzimuth(view.az) },
    skyPhase: skyPhaseFromSun(sunAlt),
    visiblePlanets,
    resetView: () => animateTo(initialView(hemisphere)),
  };
}
