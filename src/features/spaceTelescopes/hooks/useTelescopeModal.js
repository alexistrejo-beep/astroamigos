import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Estado del modal de detalle: abre por id, cierra con Escape,
 * bloquea el scroll del fondo y devuelve el foco al botón que lo abrió.
 */
export function useTelescopeModal() {
  const [selectedId, setSelectedId] = useState(null);
  const returnFocusRef = useRef(null);

  const open = useCallback((id) => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelectedId(id ?? null);
  }, []);

  const close = useCallback(() => {
    setSelectedId(null);
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    if (target?.isConnected) requestAnimationFrame(() => target.focus());
  }, []);

  useEffect(() => {
    if (!selectedId) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedId, close]);

  return { selectedId, isOpen: Boolean(selectedId), open, close };
}
