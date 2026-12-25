import { useCallback, useEffect, useRef, useState } from "react";

const clampPercent = (value) => Math.min(100, Math.max(0, Number(value) || 0));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function prefersReducedMotion() {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  } catch {
    return false;
  }
}

/**
 * Estado y animación de la línea divisoria del visor partido.
 * - position: 0 = solo "antes", 100 = foto "después" revelada por completo.
 * - play():  recorre a velocidad constante hasta 100 % (si ya estaba al final, vuelve a empezar desde 0).
 * - pause(), reset() (vuelve a 0), goTo(n) (desplazamiento suave), setPosition(n) (arrastre directo).
 * Con "reducir movimiento" del sistema, los saltos son instantáneos.
 */
export function useSplitReveal({ initial = 50, duration = 6000 } = {}) {
  const [position, setPositionState] = useState(clampPercent(initial));
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef(null);
  const positionRef = useRef(clampPercent(initial));

  const commit = useCallback((value) => {
    positionRef.current = value;
    setPositionState(value);
  }, []);

  const stop = useCallback(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    setPlaying(false);
  }, []);

  /** Anima desde la posición actual hasta `target` en `ms` milisegundos. */
  const animate = useCallback(
    (target, ms, easing, onDone) => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      const from = positionRef.current;
      const to = clampPercent(target);
      if (ms <= 0 || prefersReducedMotion() || from === to) {
        commit(to);
        frameRef.current = null;
        onDone?.();
        return;
      }
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / ms);
        commit(from + (to - from) * easing(t));
        if (t < 1) frameRef.current = requestAnimationFrame(tick);
        else {
          frameRef.current = null;
          onDone?.();
        }
      };
      frameRef.current = requestAnimationFrame(tick);
    },
    [commit],
  );

  const play = useCallback(() => {
    const startFrom = positionRef.current >= 99.5 ? 0 : positionRef.current;
    commit(startFrom);
    setPlaying(true);
    // velocidad constante: el tiempo depende de cuánto falta por recorrer
    animate(100, duration * ((100 - startFrom) / 100), (t) => t, () => setPlaying(false));
  }, [animate, commit, duration]);

  const pause = useCallback(() => stop(), [stop]);

  const reset = useCallback(() => {
    stop();
    commit(0);
  }, [stop, commit]);

  const goTo = useCallback(
    (target) => {
      stop();
      animate(target, 450, easeInOut);
    },
    [stop, animate],
  );

  const setPosition = useCallback(
    (value) => {
      stop();
      commit(clampPercent(value));
    },
    [stop, commit],
  );

  useEffect(() => () => frameRef.current && cancelAnimationFrame(frameRef.current), []);

  return { position, playing, play, pause, reset, goTo, setPosition };
}
