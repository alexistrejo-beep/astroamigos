import { useEffect, useMemo, useState } from "react";
import { POSADAS } from "../data/locations";
import { getSkyEvents } from "../services/skyEventsService";
import { isValidTimeZone } from "../utils/timezoneFormatter";

export function useSkyCalendar() {
  const [location, setLocation] = useState(POSADAS);
  const [locationStatus, setLocationStatus] = useState("idle");
  const [locationError, setLocationError] = useState("");
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [category, setCategory] = useState("all");
  const [proximity, setProximity] = useState("all");
  const [visibility, setVisibility] = useState("all");

  useEffect(() => {
    let active = true;
    setStatus("loading");
    getSkyEvents(location)
      .then((items) => {
        if (!active) return;
        setEvents(items);
        setStatus(items.length ? "success" : "empty");
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message);
        setStatus("error");
      });
    return () => { active = false; };
  }, [location]);

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setLocationStatus("error");
      setLocationError("Tu navegador no admite geolocalización. Se mantiene Posadas.");
      return;
    }
    setLocationStatus("loading");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({
          id: "gps",
          name: "Mi ubicación",
          region: "Coordenadas actuales",
          lat: coords.latitude,
          lon: coords.longitude,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        });
        setLocationStatus("success");
        setLocationError("");
      },
      () => {
        setLocation(POSADAS);
        setLocationStatus("error");
        setLocationError("No se pudo obtener la ubicación. Se usa Posadas.");
      },
      { timeout: 10000, maximumAge: 600000 },
    );
  };

  const setCustomTimeZone = (timeZone) => {
    if (!isValidTimeZone(timeZone)) {
      setLocationError("Zona horaria IANA no válida.");
      return;
    }
    setLocation((current) => ({ ...current, timeZone }));
    setLocationStatus("success");
    setLocationError("");
  };

  const filteredEvents = useMemo(() => {
    const now = Date.now();
    const horizon = 180 * 86400000;
    return events.filter((event) => {
      if (category !== "all" && event.category !== category) return false;
      if (visibility !== "all" && event.visibility !== "todos" && event.visibility !== visibility) return false;
      if (proximity === "soon" && (event.dateObject.getTime() < now || event.dateObject.getTime() - now > horizon)) return false;
      if (proximity === "later" && event.dateObject.getTime() - now <= horizon) return false;
      return true;
    });
  }, [events, category, proximity, visibility]);

  return {
    location, locationStatus, locationError, locate, setLocation, setCustomTimeZone,
    events: filteredEvents, status, error, category, setCategory, proximity, setProximity, visibility, setVisibility,
  };
}
