import AnimatedMoonPhase from "../AnimatedMoonPhase/AnimatedMoonPhase";
import { useMoonDashboardData } from "../../hooks/useMoonDashboardData";
import MoonDateHeader from "./MoonDateHeader";
import MoonDayComparison from "./MoonDayComparison";
import MoonObservationSections from "./MoonObservationSections";
import "./MoonDashboard.css";

export default function MoonDashboard({
  day,
  moon,
  now,
  timeZone,
  lat,
  lon,
  riseSet,
  hemisphere,
  locationName,
}) {
  const data = useMoonDashboardData({ day, moon, timeZone, lat, lon, riseSet });

  if (data.status === "loading") {
    return <p className="moon-dashboard__state" role="status">Calculando la información lunar…</p>;
  }
  if (data.status === "empty") {
    return <p className="moon-dashboard__state">Seleccioná un día del calendario lunar.</p>;
  }
  if (data.status === "error") {
    return <p className="moon-dashboard__state moon-dashboard__state--error" role="alert">{data.error}</p>;
  }

  return (
    <section className="moon-dashboard" aria-live="polite">
      <MoonDateHeader selected={data.selected} now={now} timeZone={timeZone} locationName={locationName} />
      <div className="moon-dashboard__hero">
        <AnimatedMoonPhase
          phase={moon.phase}
          illumination={moon.illumination}
          phaseName={moon.phaseName}
          hemisphere={hemisphere}
          size={230}
        />
        <MoonObservationSections selected={data.selected} timeZone={timeZone} hemisphere={hemisphere} />
      </div>
      <MoonDayComparison previous={data.previous} selected={data.selected} timeZone={timeZone} />
    </section>
  );
}
