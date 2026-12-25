import { useCallback, useEffect, useState } from "react";
import { createDedication, readDedications, writeDedications } from "../services/dedicationMessages";

export function useDedications(campaignId) {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    setStatus("loading");
    try {
      const all = readDedications();
      const own = all.filter((item) => item.campaignId === campaignId);
      setMessages(own);
      setStatus(own.length ? "success" : "empty");
    } catch (requestError) {
      setError(requestError?.message || "No se pudieron cargar los mensajes.");
      setStatus("error");
    }
  }, [campaignId]);

  const add = useCallback((input) => {
    const check = createDedication(input);
    if (!check.ok) return check;
    const record = { ...check.message, campaignId };
    const all = readDedications();
    const next = [record, ...all];
    const saved = writeDedications(next);
    if (!saved.ok) return { ok: false, error: saved.error };
    setMessages((current) => [record, ...current]);
    setStatus("success");
    setError("");
    return { ok: true, message: record };
  }, [campaignId]);

  return { messages, status, error, add };
}
