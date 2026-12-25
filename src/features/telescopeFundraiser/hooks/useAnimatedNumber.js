import { useEffect, useRef, useState } from "react";

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

function prefersReducedMotion() {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  } catch {
    return false;
  }
}

/**
 * Anima un número hacia `target` (p. ej. el porcentaje recaudado) para que la imagen
 * del telescopio se vaya "cargando" de forma suave cuando llega una donación.
 * Con "reducir movimiento" del sistema salta directo al valor final.
 */
export function useAnimatedNumber(target, { duration = 1100, from } = {}) {
  const [value, setValue] = useState(from ?? target);
  const valueRef = useRef(from ?? target);
  const frameRef = useRef(null);

  useEffect(() => {
    const start = valueRef.current;
    const end = Number(target) || 0;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    if (start === end || prefersReducedMotion()) {
      valueRef.current = end;
      setValue(end);
      return undefined;
    }
    const startedAt = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - startedAt) / duration);
      const next = start + (end - start) * easeOutCubic(t);
      valueRef.current = next;
      setValue(next);
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => frameRef.current && cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return value;
}
