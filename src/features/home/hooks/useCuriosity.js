import { useCallback, useState } from "react";

/** Elige un objeto al azar de `pool` sin repetir el anterior. Estado: idle → revealed. */
export function useCuriosity(pool) {
  const [current, setCurrent] = useState(null);

  const spark = useCallback(() => {
    setCurrent((prev) => {
      if (!pool.length) return null;
      const options = pool.length > 1 ? pool.filter((o) => o.id !== prev?.id) : pool;
      return options[Math.floor(Math.random() * options.length)];
    });
  }, [pool]);

  return { status: !pool.length ? "empty" : current ? "revealed" : "idle", current, spark };
}
