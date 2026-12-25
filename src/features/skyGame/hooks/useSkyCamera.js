import { useCallback, useEffect, useRef, useState } from "react";
import { angleDiff, clamp, pixelsPerDegree, wrap360 } from "../utils/skyMath";

export const FOV_LIMITS = { min: 35, max: 120 };
const PITCH_LIMITS = { min: 0, max: 75 };

const normalize = (cam) => ({
  yaw: wrap360(cam.yaw),
  pitch: clamp(cam.pitch, PITCH_LIMITS.min, PITCH_LIMITS.max),
  fov: clamp(cam.fov, FOV_LIMITS.min, FOV_LIMITS.max),
});

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Cámara del cielo: dirección (yaw = acimut), altura (pitch) y campo de visión (fov). */
export function useSkyCamera(initial = { yaw: 110, pitch: 24, fov: 90 }) {
  const [camera, setCamera] = useState(() => normalize(initial));
  const [viewport, setViewport] = useState({ w: 960, h: 540 });
  const cameraRef = useRef(camera);
  const animRef = useRef(null);
  cameraRef.current = camera;

  const stopAnimation = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    animRef.current = null;
  }, []);

  const rotate = useCallback((dAz, dAlt) => {
    stopAnimation();
    setCamera((c) => normalize({ ...c, yaw: c.yaw + dAz, pitch: c.pitch + dAlt }));
  }, [stopAnimation]);

  const zoom = useCallback((factor) => setCamera((c) => normalize({ ...c, fov: c.fov * factor })), []);

  const animateTo = useCallback((az, alt, onDone) => {
    stopAnimation();
    const from = cameraRef.current;
    const dYaw = angleDiff(az, from.yaw);
    const dPitch = clamp(alt, PITCH_LIMITS.min, PITCH_LIMITS.max) - from.pitch;
    const duration = clamp(Math.hypot(dYaw, dPitch) * 6, 250, 900);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const e = easeInOut(t);
      setCamera(normalize({ ...from, yaw: from.yaw + dYaw * e, pitch: from.pitch + dPitch * e }));
      if (t < 1) animRef.current = requestAnimationFrame(step);
      else {
        animRef.current = null;
        onDone?.();
      }
    };
    animRef.current = requestAnimationFrame(step);
  }, [stopAnimation]);

  useEffect(() => stopAnimation, [stopAnimation]);

  const ppd = pixelsPerDegree(camera, viewport);
  return {
    camera,
    viewport,
    setViewport,
    ppd,
    fovX: viewport.w / ppd,
    fovY: viewport.h / ppd,
    rotate,
    zoom,
    animateTo,
  };
}
