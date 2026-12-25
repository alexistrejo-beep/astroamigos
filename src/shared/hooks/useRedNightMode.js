import { useCallback, useSyncExternalStore } from "react";

// Modo nocturno de luz roja: una sola fuente de verdad para toda la página.
// La barra superior y el observatorio lo leen y lo cambian por acá, así siempre coinciden
// y el filtro rojo se aplica una única vez (en <html data-observatory="red">).
const KEY = "astroamigos:redNightMode";
const EVENT = "astroamigos:red-night-mode";

function read() {
  try { return localStorage.getItem(KEY) === "true"; }
  catch { return false; }
}

let memory = read(); // respaldo si el almacenamiento está bloqueado

function apply(value) {
  if (typeof document !== "undefined") document.documentElement.dataset.observatory = value ? "red" : "normal";
}
apply(memory);

function subscribe(callback) {
  const onStorage = (event) => {
    if (event.key && event.key !== KEY) return;
    memory = read();
    apply(memory);
    callback();
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onStorage); // otras pestañas
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => memory;

export function setRedNightMode(value) {
  memory = Boolean(value);
  try { localStorage.setItem(KEY, String(memory)); } catch { /* sigue en memoria */ }
  apply(memory);
  window.dispatchEvent(new Event(EVENT));
}

/** [activo, cambiar] — se sincroniza entre componentes y pestañas. */
export function useRedNightMode() {
  const enabled = useSyncExternalStore(subscribe, getSnapshot, () => false);
  const change = useCallback((value) => setRedNightMode(value), []);
  return [enabled, change];
}
