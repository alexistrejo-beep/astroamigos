import { useMemo } from "react";
import { zonedDate } from "../../../shared/time/zonedTime";
import { useHemisphere } from "./useHemisphere";
import { useMoonLocation } from "./useMoonLocation";
import { useMoonMonth } from "./useMoonMonth";
import { useNow } from "./useNow";
import { useSelectedMoon } from "./useSelectedMoon";
import { getMoonRiseSet, getMoonState } from "../services/moonEphemeris";

export function useMoonSummary() {
  const loc = useMoonLocation();
  const now = useNow(60000);
  const calendar = useMoonMonth({
    timeZone: loc.location.timeZone,
    lat: loc.location.lat,
    lon: loc.location.lon,
  });
  const moon = useSelectedMoon({ day: calendar.selected, isToday: calendar.isToday, now });
  const hemi = useHemisphere(loc.location.lat);

  const data = useMemo(() => {
    if (!calendar.selected || moon.status !== "success") {
      return moon.status === "error"
        ? { status: "error", error: moon.error }
        : { status: calendar.selected ? "loading" : "empty" };
    }

    try {
      const day = calendar.selected;
      const previousDate = new Date(Date.UTC(day.year, day.month - 1, day.day - 1, 12));
      const previous = {
        year: previousDate.getUTCFullYear(),
        month: previousDate.getUTCMonth() + 1,
        day: previousDate.getUTCDate(),
      };
      const previousNoon = zonedDate(previous.year, previous.month, previous.day, 12, loc.location.timeZone);
      const previousState = getMoonState(previousNoon);
      const previousStart = zonedDate(previous.year, previous.month, previous.day, 0, loc.location.timeZone);
      const next = new Date(Date.UTC(previous.year, previous.month - 1, previous.day + 1, 12));
      const previousEnd = zonedDate(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), 0, loc.location.timeZone);

      return {
        status: "success",
        now,
        location: loc.location,
        selected: day,
        moon,
        previousState,
        previous,
        selectedRiseSet: calendar.riseSet,
        previousRiseSet: getMoonRiseSet(loc.location.lat, loc.location.lon, previousStart, previousEnd),
      };
    } catch (error) {
      return { status: "error", error: error?.message ?? "No se pudo calcular el resumen lunar." };
    }
  }, [calendar.selected, calendar.riseSet, moon, now, loc.location]);

  // Próxima Luna llena (con su distancia, para avisar si es Superluna).
  const nextFull = useMemo(() => {
    if (moon.status !== "success") return null;
    try {
      const event = moon.nextQuarters?.find((item) => item.quarter === 2);
      if (!event) return null;
      return { date: event.date, distanceKm: getMoonState(event.date).distanceKm };
    } catch {
      return null;
    }
  }, [moon]);

  // El calendario y el hemisferio viajan siempre (también en carga o error) para que la vista no quede vacía.
  return {
    ...data,
    location: data.location ?? loc.location,
    calendar,
    hemisphere: hemi.hemisphere,
    nextFull,
  };
}
