import { useCallback, useEffect, useMemo, useState } from "react";
import { BASE_CATALOG, CATALOG_CATEGORIES, CUSTOM_CODE_PREFIX, catalogKey } from "../data/messierCatalog";
import { BRIGHT_STARS } from "../data/brightStars";

// Estrellas destacadas (mag ≤ 2.5) que no están ya como "Estrella / Sistema" en el catálogo base.
const LINKED_STARS = new Set(BASE_CATALOG.map((item) => item.starId).filter(Boolean));
const FEATURED_STARS = BRIGHT_STARS
  .filter((item) => item.mag <= 2.5 && !LINKED_STARS.has(item.id))
  .map((item) => ({
    code: "★", name: item.name, category: "Estrella / Sistema", ra: item.ra, dec: item.dec,
    mag: item.mag, constellation: item.constellation, origin: "estrella", key: `star:${item.id}`,
  }));
import { CUSTOM_CATALOG_KEY, isValidCustomObject, readList, writeList } from "../services/skyStorage";
import { horizontalToEquatorialJ2000 } from "../services/skyEphemeris";
import { compassFromAzimuth, normalizeAzimuth } from "../utils/skyCoordinates";

/** Próximo código correlativo: AA-01, AA-02… (no reutiliza números borrados por debajo del máximo). */
export function nextCustomCode(items, prefix = CUSTOM_CODE_PREFIX) {
  const pattern = new RegExp(`^${prefix}-(\\d+)$`);
  const max = items.reduce((acc, item) => {
    const match = pattern.exec(item?.code ?? "");
    return match ? Math.max(acc, Number(match[1])) : acc;
  }, 0);
  return `${prefix}-${String(max + 1).padStart(2, "0")}`;
}

/**
 * Catálogo interno tipo Messier: base de referencia + objetos propios (AA-XX) persistidos.
 * status: "loading" → "success" | "empty" | "error".
 */
export function useMessierCatalog() {
  const [customItems, setCustomItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const result = readList(CUSTOM_CATALOG_KEY, isValidCustomObject);
    setCustomItems(result.items);
    setError(result.error);
    setNotice(result.recovered ? "Se descartaron registros dañados del catálogo propio." : "");
    setStatus(result.error ? "error" : result.items.length ? "success" : "empty");
  }, []);

  const persist = useCallback((next) => {
    setCustomItems(next);
    try {
      writeList(CUSTOM_CATALOG_KEY, next);
      setError("");
      setStatus(next.length ? "success" : "empty");
    } catch (writeError) {
      setError(writeError?.message || "No se pudo guardar el catálogo propio.");
      setStatus("error");
    }
  }, []);

  const nextCode = useMemo(() => nextCustomCode(customItems), [customItems]);

  /**
   * Registra un objeto nuevo. Requiere acimut/altura en la ubicación y fecha activas;
   * se convierte a RA/Dec J2000 para que el objeto quede fijo en el cielo y siga la rotación.
   * Lanza Error con mensaje legible si los datos no son válidos.
   */
  const addObject = useCallback((input, { date, location }) => {
    const name = String(input?.name ?? "").trim();
    if (!name) throw new Error("Poné un nombre para el objeto.");
    if (!CATALOG_CATEGORIES.includes(input?.category)) throw new Error("Elegí una categoría válida.");
    const az = Number(input?.az);
    const alt = Number(input?.alt);
    if (!Number.isFinite(az) || !Number.isFinite(alt) || alt < -90 || alt > 90) throw new Error("Revisá el acimut (0–360°) y la altura (−90° a 90°).");
    const magText = String(input?.mag ?? "").trim().replace(",", ".");
    const mag = magText === "" ? null : Number(magText);
    if (mag !== null && (!Number.isFinite(mag) || mag < -30 || mag > 30)) throw new Error("La magnitud estimada debe ser un número (ej. 6.5).");
    // La fecha/hora de observación puede venir del formulario; si no, se usa la hora activa del cielo.
    const candidate = input?.observedAt ? new Date(input.observedAt) : date instanceof Date ? date : new Date(date ?? Date.now());
    if (Number.isNaN(candidate.getTime())) throw new Error("Revisá la fecha y hora de observación.");
    const observedAt = candidate;
    const { ra, dec } = horizontalToEquatorialJ2000({ az, alt, date: observedAt, location });
    const code = nextCustomCode(customItems);
    const item = {
      code,
      name: name.slice(0, 80),
      category: input.category,
      mag,
      ra: Number(ra.toFixed(5)),
      dec: Number(dec.toFixed(4)),
      az: Number(normalizeAzimuth(az).toFixed(2)),
      alt: Number(alt.toFixed(2)),
      compass: compassFromAzimuth(az),
      observedAt: observedAt.toISOString(), // UTC ISO 8601
      locationId: location?.id ?? null,
      locationName: location?.name ?? "",
      timeZone: location?.timeZone ?? "UTC",
      notes: String(input?.notes ?? "").trim().slice(0, 500),
      createdAt: new Date().toISOString(),
    };
    persist([...customItems, item]);
    return item;
  }, [customItems, persist]);

  const removeObject = useCallback((code) => persist(customItems.filter((item) => item.code !== code)), [customItems, persist]);

  /** Lista unificada para filtrar/inspeccionar: base + propios, con su clave del mini Stellarium. */
  const entries = useMemo(() => [
    ...BASE_CATALOG.map((item) => ({ ...item, origin: "base", key: catalogKey(item) })),
    ...FEATURED_STARS,
    ...customItems.map((item) => ({ ...item, origin: "propio", key: `custom:${item.code}`, constellation: item.constellation || "", note: item.notes })),
  ], [customItems]);

  return { customItems, entries, nextCode, addObject, removeObject, status, error, notice, categories: CATALOG_CATEGORIES };
}
