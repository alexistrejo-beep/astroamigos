import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PRICES_SEEN_AT, TELESCOPE_CATALOG } from "../data/telescopeCatalog";
import { hasLivePrices, loadTelescopePrices } from "../services/telescopePriceService";

/**
 * Catálogo de telescopios con precios de tienda.
 * status: "loading" (solo si hay backend de precios) | "ready".
 */
export function useTelescopeCatalog() {
  const [data, setData] = useState({ models: TELESCOPE_CATALOG, seenAt: PRICES_SEEN_AT, source: "reference", notice: "" });
  const [status, setStatus] = useState(hasLivePrices ? "loading" : "ready");
  const controller = useRef(null);

  const load = useCallback(async (force = false) => {
    if (!hasLivePrices) return;
    controller.current?.abort();
    controller.current = new AbortController();
    setStatus("loading");
    try {
      const result = await loadTelescopePrices({ force, signal: controller.current.signal });
      setData({ notice: "", ...result });
      setStatus("ready");
    } catch (error) {
      if (error?.name !== "AbortError") setStatus("ready");
    }
  }, []);

  useEffect(() => {
    load();
    return () => controller.current?.abort();
  }, [load]);

  const byId = useMemo(() => new Map(data.models.map((model) => [model.id, model])), [data.models]);

  return {
    status,
    models: data.models,
    seenAt: data.seenAt,
    source: data.source,
    notice: data.notice,
    canRefresh: hasLivePrices,
    refresh: () => load(true),
    getModel: (id) => byId.get(id) ?? null,
  };
}
