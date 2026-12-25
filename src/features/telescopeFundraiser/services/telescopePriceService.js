import { PRICES_SEEN_AT, TELESCOPE_CATALOG } from "../data/telescopeCatalog";

/**
 * Precios de telescopios: referencia local + actualización opcional desde un backend.
 *
 * Sin configuración usa los precios relevados en data/telescopeCatalog.js.
 * Con VITE_TELESCOPE_PRICES_URL (en .env) descarga un JSON así:
 *
 *   {
 *     "updatedAt": "2027-01-10T12:00:00Z",
 *     "offers": {
 *       "cat-astromaster-70az": [
 *         { "id": "mercadolibre", "store": "Mercado Libre", "kind": "marketplace",
 *           "price": 560000, "url": "https://...", "note": "opcional", "recommended": false }
 *       ]
 *     }
 *   }
 *
 * Ese backend puede consultar las APIs de las tiendas con sus credenciales (nunca desde el navegador).
 * La respuesta se valida y se guarda en caché 12 h; si falla, se siguen mostrando los de referencia.
 */

const ENDPOINT = import.meta.env.VITE_TELESCOPE_PRICES_URL ?? "";
const CACHE_KEY = "astroamigos.telescopePrices.v1";
const CACHE_TTL = 12 * 60 * 60 * 1000;
const STORE_KINDS = new Set(["official", "specialized", "retail", "marketplace", "import"]);

export const hasLivePrices = Boolean(ENDPOINT);

const reference = () => ({ models: TELESCOPE_CATALOG, seenAt: PRICES_SEEN_AT, source: "reference" });

function cleanOffer(raw, index) {
  if (!raw || typeof raw !== "object") return null;
  const price = Number(raw.price);
  if (!Number.isFinite(price) || price <= 0 || price > 100_000_000) return null;
  let url = "";
  try {
    const parsed = new URL(String(raw.url ?? ""));
    if (parsed.protocol === "https:") url = parsed.href;
  } catch {
    /* sin enlace */
  }
  const text = (value, max) => String(value ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max);
  const store = text(raw.store, 40);
  if (!store) return null;
  return {
    id: text(raw.id, 40) || `oferta-${index}`,
    store,
    kind: STORE_KINDS.has(raw.kind) ? raw.kind : "marketplace",
    price: Math.round(price),
    url,
    note: text(raw.note, 140),
    recommended: raw.recommended === true,
  };
}

/** Une los precios recibidos con el catálogo; solo acepta modelos conocidos. */
export function mergeLivePrices(payload) {
  if (!payload || typeof payload !== "object" || typeof payload.offers !== "object") throw new Error("Formato de precios no válido.");
  const updatedAt = Number.isFinite(Date.parse(payload.updatedAt)) ? new Date(payload.updatedAt).toISOString().slice(0, 10) : PRICES_SEEN_AT;
  const models = TELESCOPE_CATALOG.map((model) => {
    const incoming = Array.isArray(payload.offers[model.id]) ? payload.offers[model.id].map(cleanOffer).filter(Boolean) : [];
    return incoming.length ? { ...model, offers: incoming } : model;
  });
  return { models, seenAt: updatedAt, source: "live" };
}

function readCache() {
  try {
    const cached = JSON.parse(window.localStorage.getItem(CACHE_KEY) ?? "null");
    if (cached && Date.now() - cached.savedAt < CACHE_TTL) return { ...mergeLivePrices(cached.payload), source: "cache" };
  } catch {
    /* caché dañada: se ignora */
  }
  return null;
}

/**
 * Devuelve { models, seenAt, source: "reference" | "live" | "cache", notice? }.
 * Nunca lanza: ante cualquier problema vuelve a la referencia con un aviso.
 */
export async function loadTelescopePrices({ force = false, signal } = {}) {
  if (!ENDPOINT) return reference();
  if (!force) {
    const cached = readCache();
    if (cached) return cached;
  }
  try {
    const response = await fetch(ENDPOINT, { signal, headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const result = mergeLivePrices(payload);
    try {
      window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), payload }));
    } catch {
      /* sin espacio: no se cachea */
    }
    return result;
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    return { ...reference(), notice: "No se pudieron actualizar los precios; se muestran los de referencia." };
  }
}
