import { useCallback, useEffect, useMemo, useState } from "react";
import { MARKS_KEY, isValidMark, readList, writeList } from "../services/skyStorage";

/**
 * Objetos marcados / fijados en la bitácora de la sesión (persisten en localStorage).
 * status: "loading" → "success" | "empty" | "error". Un fallo al guardar no borra la marca en memoria.
 */
export function useSkyMarks() {
  const [marks, setMarks] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const result = readList(MARKS_KEY, isValidMark);
    setMarks(result.items);
    setError(result.error);
    setNotice(result.recovered ? "Algunas marcas guardadas estaban dañadas y se descartaron." : "");
    setStatus(result.error ? "error" : result.items.length ? "success" : "empty");
  }, []);

  const persist = useCallback((next) => {
    setMarks(next);
    try {
      writeList(MARKS_KEY, next);
      setError("");
      setStatus(next.length ? "success" : "empty");
    } catch (writeError) {
      setError(writeError?.message || "No se pudieron guardar las marcas.");
      setStatus("error");
    }
  }, []);

  const markedKeys = useMemo(() => new Set(marks.map((item) => item.key)), [marks]);
  const isMarked = useCallback((key) => markedKeys.has(key), [markedKeys]);

  /** Marca o desmarca un objeto, guardando dónde y cuándo se observó. */
  const toggleMark = useCallback((object, { date, location } = {}) => {
    if (!object?.key) return;
    if (markedKeys.has(object.key)) {
      persist(marks.filter((item) => item.key !== object.key));
      return;
    }
    const observedAt = (date instanceof Date ? date : new Date()).toISOString(); // UTC ISO 8601
    persist([{
      key: object.key,
      name: object.name,
      kind: object.kind,
      code: object.code ?? null,
      category: object.category ?? null,
      mag: Number.isFinite(object.mag) ? Number(object.mag.toFixed(2)) : null,
      az: Number.isFinite(object.az) ? Number(object.az.toFixed(2)) : null,
      alt: Number.isFinite(object.alt) ? Number(object.alt.toFixed(2)) : null,
      compass: object.compass ?? null,
      markedAt: observedAt,
      locationId: location?.id ?? null,
      locationName: location?.name ?? "",
      timeZone: location?.timeZone ?? "UTC",
      note: "",
    }, ...marks]);
  }, [marks, markedKeys, persist]);

  const updateNote = useCallback((key, note) => {
    persist(marks.map((item) => (item.key === key ? { ...item, note: String(note).slice(0, 280) } : item)));
  }, [marks, persist]);

  const removeMark = useCallback((key) => persist(marks.filter((item) => item.key !== key)), [marks, persist]);
  const clearMarks = useCallback(() => persist([]), [persist]);

  return { marks, markedKeys, isMarked, toggleMark, updateNote, removeMark, clearMarks, status, error, notice };
}
