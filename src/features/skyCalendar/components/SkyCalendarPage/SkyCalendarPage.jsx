import { useSkyCalendar } from "../../hooks/useSkyCalendar";
import SkyLocationPicker from "../SkyLocationPicker/SkyLocationPicker";
import SkyFilters from "../SkyFilters/SkyFilters";
import SkyEventCard from "../SkyEventCard/SkyEventCard";
import "./SkyCalendarPage.css";

export default function SkyCalendarPage() {
  const calendar = useSkyCalendar();
  const shownEvents = calendar.events;
  const chooseCity = (city) => calendar.setLocation(city);

  return (
    <section className="sky-calendar">
      <header className="sky-calendar__header">
        <div><p className="eyebrow">Calendario del cielo</p><h1>Eventos bajo tu horizonte</h1><p>Estaciones, planetas, eclipses y lluvias de meteoros calculados con efemérides para tu ubicación y convertidos a tu zona horaria.</p></div>
      </header>
      <SkyLocationPicker location={calendar.location} status={calendar.locationStatus} error={calendar.locationError} onLocate={calendar.locate} onChooseCity={chooseCity} onCustomTimeZone={calendar.setCustomTimeZone} />
      <SkyFilters category={calendar.category} setCategory={calendar.setCategory} proximity={calendar.proximity} setProximity={calendar.setProximity} visibility={calendar.visibility} setVisibility={calendar.setVisibility} />
      {calendar.status === "loading" && <p className="sky-calendar__state" role="status">Cargando eventos…</p>}
      {calendar.status === "error" && <p className="sky-calendar__state sky-calendar__state--error" role="alert">{calendar.error}</p>}
      {calendar.status === "empty" && <p className="sky-calendar__state">No hay eventos disponibles.</p>}
      {calendar.status === "success" && (
        shownEvents.length ? (
          <div className="sky-calendar__grid">
            {shownEvents.map((event) => <SkyEventCard key={event.id} event={event} timeZone={calendar.location.timeZone} latitude={calendar.location.lat} />)}
          </div>
        ) : <p className="sky-calendar__state">No hay eventos que coincidan con los filtros.</p>
      )}
    </section>
  );
}
