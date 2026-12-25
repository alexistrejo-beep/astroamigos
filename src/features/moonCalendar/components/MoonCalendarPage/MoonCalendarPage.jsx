import { useHemisphere } from "../../hooks/useHemisphere";
import { useMoonLocation } from "../../hooks/useMoonLocation";
import { useMoonMonth } from "../../hooks/useMoonMonth";
import { useNow } from "../../hooks/useNow";
import { useSelectedMoon } from "../../hooks/useSelectedMoon";
import MoonDashboard from "../MoonDashboard/MoonDashboard";
import DayDetail from "../DayDetail/DayDetail";
import MonthGrid from "../MonthGrid/MonthGrid";
import MoonLocationPicker from "../MoonLocationPicker/MoonLocationPicker";
import PhaseGuide from "../PhaseGuide/PhaseGuide";
import "./MoonCalendarPage.css";

export default function MoonCalendarPage() {
  const loc = useMoonLocation();
  const { location } = loc;
  const now = useNow(60000);
  const hemi = useHemisphere(location.lat);
  const cal = useMoonMonth({ timeZone: location.timeZone, lat: location.lat, lon: location.lon });

  // La Luna de arriba sigue a la fecha seleccionada en el calendario
  const moon = useSelectedMoon({ day: cal.selected, isToday: cal.isToday, now });

  return (
    <section className="moon-page">
      <header className="moon-page__header">
        <div>
          <p className="eyebrow">Calendario Lunar</p>
          <h1>La Luna, noche a noche</h1>
          <p>Fase, iluminación y horarios calculados con efemérides astronómicas para tu zona horaria.</p>
        </div>
        <MoonLocationPicker
          location={location}
          status={loc.status}
          error={loc.error}
          onLocate={loc.locate}
          onChooseCity={loc.chooseCity}
          onReset={loc.reset}
        />
      </header>

      {loc.status === "loading" && <p className="moon-page__loading" role="status">Obteniendo ubicación actual…</p>}

      <MoonDashboard
        day={cal.selected}
        moon={moon}
        now={now}
        timeZone={location.timeZone}
        lat={location.lat}
        lon={location.lon}
        riseSet={cal.riseSet}
        hemisphere={hemi.hemisphere}
        locationName={location.name}
      />

      <div className="moon-page__calendar">
        {cal.month.status === "success" ? (
          cal.month.days.some(Boolean) ? (
            <MonthGrid
            view={cal.view}
            days={cal.month.days}
            todayKey={cal.todayKey}
            selectedKey={cal.selected?.key}
            hemisphere={hemi.hemisphere}
            timeZone={location.timeZone}
            onSelect={cal.select}
            onStep={cal.stepDay}
            onPrev={() => cal.goTo(-1)}
            onNext={() => cal.goTo(1)}
            onToday={cal.goToday}
            />
          ) : (
            <p className="moon-page__empty">No hay días disponibles para este mes.</p>
          )
        ) : (
          <p className="moon-page__error" role="alert">No se pudo calcular este mes. {cal.month.error}</p>
        )}
        <DayDetail day={cal.selected} riseSet={cal.riseSet} hemisphere={hemi.hemisphere} timeZone={location.timeZone} hasCoords={loc.hasCoords} locationName={location.name} />
      </div>

      <PhaseGuide hemisphere={hemi.hemisphere} hemisphereSource={hemi.source} onHemisphere={hemi.setHemisphere} />
    </section>
  );
}
