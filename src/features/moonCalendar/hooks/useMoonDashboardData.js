import { useMemo } from "react";
import { zonedDate } from "../../../shared/time/zonedTime";
import { getMoonRiseSet, getMoonState } from "../services/moonEphemeris";
import { dayPhaseName, phaseNameFromAngle } from "../utils/phaseNames";

export function useMoonDashboardData({ day, moon, timeZone, lat, lon, riseSet }) {
  return useMemo(() => {
    if (!day) return { status: "empty" };
    if (!moon || moon.status !== "success") {
      if (moon?.status === "error") return { status: "error", error: moon.error };
      return { status: "loading" };
    }

    try {
      const previousDate = new Date(Date.UTC(day.year, day.month - 1, day.day - 1, 12));
      const previous = {
        year: previousDate.getUTCFullYear(),
        month: previousDate.getUTCMonth() + 1,
        day: previousDate.getUTCDate(),
      };
      const previousNoon = zonedDate(previous.year, previous.month, previous.day, 12, timeZone);
      const previousState = getMoonState(previousNoon);
      const previousStart = zonedDate(previous.year, previous.month, previous.day, 0, timeZone);
      const next = new Date(Date.UTC(previous.year, previous.month - 1, previous.day + 1, 12));
      const previousEnd = zonedDate(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), 0, timeZone);
      const previousRiseSet = lat != null && lon != null
        ? { status: "success", ...getMoonRiseSet(lat, lon, previousStart, previousEnd) }
        : { status: "empty", rise: null, set: null };

      return {
        status: "success",
        selected: {
          ...day,
          name: dayPhaseName(day.state, day.event),
          riseSet,
        },
        previous: {
          ...previous,
          name: phaseNameFromAngle(previousState.phaseAngle),
          state: previousState,
          riseSet: previousRiseSet,
        },
      };
    } catch (error) {
      return { status: "error", error: error?.message ?? "No se pudieron preparar los datos lunares." };
    }
  }, [day, moon, timeZone, lat, lon, riseSet]);
}
