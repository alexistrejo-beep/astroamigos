import { useEffect, useRef } from "react";

const isTyping = (el) => el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);

/**
 * Atajos de teclado del visor. `handlers` se lee desde una ref para no re-suscribirse en cada render.
 * Flechas / WASD: mover · + / −: zoom · Espacio: identificar · H: pista · Esc: cerrar tarjeta
 */
export function useKeyboardControls(handlers, enabled = true) {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (e) => {
      if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      const h = ref.current;
      const key = e.key.toLowerCase();
      const map = {
        arrowleft: () => h.rotate(-1, 0), a: () => h.rotate(-1, 0),
        arrowright: () => h.rotate(1, 0), d: () => h.rotate(1, 0),
        arrowup: () => h.rotate(0, 1), w: () => h.rotate(0, 1),
        arrowdown: () => h.rotate(0, -1), s: () => h.rotate(0, -1),
        "+": () => h.zoom(0.88), "=": () => h.zoom(0.88),
        "-": () => h.zoom(1.14), _: () => h.zoom(1.14),
        " ": () => h.identify(), enter: () => h.identify(),
        h: () => h.hint(),
        escape: () => h.escape(),
      };
      const action = map[key];
      if (!action) return;
      // No secuestrar Enter/Espacio cuando el foco está en un botón (el botón ya actúa)
      if ((key === " " || key === "enter") && e.target.tagName === "BUTTON") return;
      e.preventDefault();
      action();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}
