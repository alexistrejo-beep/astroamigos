import { useState } from "react";
import { useRedNightMode } from "../../../shared/hooks/useRedNightMode";
import { POSADAS_FALLBACK } from "../data/astroHubData";
import { readJson, writeJson } from "../services/astroHubStorage";
import { useAstroHubDate } from "./useAstroHubDate";

export function useAstroHub(initialSection = "resumen") {
  const [activeSection, setActiveSection] = useState(initialSection);
  const [status, setStatus] = useState("success");
  const [kidsEnabled, setKidsEnabled] = useState(() => readJson("astroamigos:astroHub:kids", false) === true);
  const [redNightMode, setRedNightMode] = useRedNightMode();
  const date = useAstroHubDate();

  const changeKids = (enabled) => {
    setKidsEnabled(enabled);
    writeJson("astroamigos:astroHub:kids", enabled);
  };


  const savedLocation = readJson("astroamigos:astroHub:location", null);
  const location = savedLocation?.lat != null && savedLocation?.lon != null ? savedLocation : POSADAS_FALLBACK;

  return {
    activeSection,
    setActiveSection,
    status,
    setStatus,
    kidsEnabled,
    setKidsEnabled: changeKids,
    redNightMode,
    setRedNightMode,
    location,
    ...date,
  };
}
