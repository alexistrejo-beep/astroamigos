import { useEffect, useState } from "react";
import { POSADAS_FALLBACK } from "../data/astroHubData";
import { resolveTimeZone } from "../utils/dateUtils";

export function useAstroHubDate(intervalMs = 60000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  let zone;
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    zone = POSADAS_FALLBACK.timeZone;
  }

  return { now, timeZone: resolveTimeZone(zone) };
}
