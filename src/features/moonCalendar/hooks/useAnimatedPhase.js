import { useEffect, useRef, useState } from "react";
import { clamp01, illuminationFromPhase, shortestPhaseDelta, wrap01 } from "../utils/moonGeometry";

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Interpola suavemente { phase, illumination } hacia el objetivo.
 * - La fase avanza por el camino más corto del ciclo (adelante o atrás).
 * - La forma sigue la geometría de la fase, corregida para terminar EXACTAMENTE
 *   en la iluminación calculada por las efemérides (no en una aproximación).
 * - Con `reduced` (prefers-reduced-motion) salta directo al valor final.
 */
export function useAnimatedPhase(target, { reduced = false } = {}) {
  const [display, setDisplay] = useState(target);
  const displayRef = useRef(target);
  const frameRef = useRef(null);

  useEffect(() => {
    cancelAnimationFrame(frameRef.current);
    const from = displayRef.current;
    const to = { phase: target.phase, illumination: target.illumination };
    const delta = shortestPhaseDelta(from.phase, to.phase);

    if (reduced || (Math.abs(delta) < 1e-4 && Math.abs(from.illumination - to.illumination) < 1e-4)) {
      displayRef.current = to;
      setDisplay(to);
      return undefined;
    }

    // Desfase entre la iluminación real y la geométrica, en el origen y en el destino
    const offsetFrom = from.illumination - illuminationFromPhase(from.phase);
    const offsetTo = to.illumination - illuminationFromPhase(to.phase);
    // Saltos cortos (un día) son rápidos; saltos largos (un mes) un poco más lentos
    const duration = Math.min(1100, 320 + Math.abs(delta) * 1600);
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const e = easeInOutCubic(t);
      const phase = wrap01(from.phase + delta * e);
      const next = {
        phase,
        illumination: clamp01(illuminationFromPhase(phase) + offsetFrom * (1 - e) + offsetTo * e),
      };
      displayRef.current = next;
      setDisplay(next);
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target.phase, target.illumination, reduced]);

  return display;
}
