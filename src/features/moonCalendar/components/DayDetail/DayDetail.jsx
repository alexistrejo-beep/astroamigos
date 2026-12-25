import { formatCalendarDate, formatTime } from "../../../../shared/time/zonedTime";
import { QUARTER_NAMES, dayPhaseName, formatDays, formatKm, formatPercent } from "../../utils/phaseNames";
import MoonGlyph from "../MoonGlyph/MoonGlyph";
import { MOON_SOURCES } from "../../data/moonGuide";
import "./DayDetail.css";

/** Detalle del día seleccionado: fase, datos y salida/puesta de la Luna (si hay ubicación). */
export default function DayDetail({ day, riseSet, hemisphere, timeZone, hasCoords, locationName }) {
  if (!day) {
    return <aside className="day-detail day-detail--empty">Elige un día del calendario para ver su detalle.</aside>;
  }
  const name = dayPhaseName(day.state, day.event);
  const illumination = day.state.illumination;
  const guidance = illumination < 0.18
    ? "Favorece objetos del cielo profundo con menor luz lunar; busca un sitio oscuro y deja unos minutos para adaptar la visión."
    : illumination > 0.78
      ? "La Luna aportará mucha luz ambiente. Es un buen tramo para observar terminador, cráteres y detalles superficiales con telescopio o prismáticos."
      : "Hay luz lunar moderada. Combina observación de la Luna con objetos brillantes y evita mirar hacia una Luna alta si buscas cielo profundo.";
  const hemisphereAdvice = hemisphere === "south"
    ? "Desde el hemisferio sur, la parte iluminada de una Luna creciente puede aparecer a la izquierda; usa el horizonte y una brújula para orientarte."
    : "Desde el hemisferio norte, la parte iluminada de una Luna creciente suele verse a la derecha.";

  return (
    <aside className="day-detail" aria-live="polite">
      <p className="eyebrow">{formatCalendarDate(day.year, day.month, day.day)}</p>
      <div className="day-detail__head">
        <MoonGlyph illumination={day.state.illumination} waxing={day.state.waxing} hemisphere={hemisphere} size={92} />
        <div>
          <h2>{name}</h2>
          <span>{day.event ? "Fase principal del día" : day.state.waxing ? "Creciente" : "Menguante"} · {formatPercent(day.state.illumination)} iluminada a mediodía</span>
        </div>
      </div>

      {day.event && (
        <p className="day-detail__event">✦ {QUARTER_NAMES[day.event.quarter]} exacta a las <b className="mono">{formatTime(day.event.date, timeZone)}</b></p>
      )}

      <table className="day-detail__table mono">
        <tbody>
          <tr><th scope="row">Iluminación (mediodía)</th><td>{formatPercent(day.state.illumination)}</td></tr>
          <tr><th scope="row">Edad lunar</th><td>{formatDays(day.state.ageDays)}</td></tr>
          <tr><th scope="row">Distancia</th><td>{formatKm(day.state.distanceKm)}</td></tr>
          <tr><th scope="row">Salida de la Luna</th><td>{riseLabel(riseSet, "rise", hasCoords, timeZone)}</td></tr>
          <tr><th scope="row">Puesta de la Luna</th><td>{riseLabel(riseSet, "set", hasCoords, timeZone)}</td></tr>
        </tbody>
      </table>

      {!hasCoords && <p className="day-detail__hint">Añade tu ubicación o elige una ciudad para ver la hora de salida y puesta de la Luna.</p>}
      {hasCoords && <p className="day-detail__hint">Salida y puesta calculadas para un horizonte despejado y a nivel del suelo; el relieve, los edificios o la refracción pueden cambiarlas unos minutos.</p>}
      <section className="day-detail__guide">
        <h3>Guía de observación · {locationName}</h3>
        <p>{guidance}</p>
        <p>{hemisphereAdvice}</p>
      </section>
      <nav className="day-detail__sources" aria-label="Referencias de fases lunares">
        {MOON_SOURCES.map((source) => (
          <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>
        ))}
      </nav>
    </aside>
  );
}

function riseLabel(riseSet, key, hasCoords, timeZone) {
  if (!hasCoords) return "requiere ubicación";
  if (riseSet.status === "error") return "no se pudo calcular";
  return riseSet[key] ? formatTime(riseSet[key], timeZone) : "no ocurre este día";
}
