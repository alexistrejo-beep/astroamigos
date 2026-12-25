import { useMemo, useState } from "react";
import { useAstroEvents } from "../../hooks/useAstroEvents";
import { formatInZone, upcomingEvents } from "../../utils/skyTimeEngine";
import { minutesUntil, relativeText, sunAltitudeAt } from "../../utils/skyNowEngine";
import { skyPhaseFromSun } from "../../services/skyEphemeris";
import "./SkyEventsTimeline.css";

/** Cómo está el cielo local en el instante del evento (con la altura real del Sol). */
function localSkyAt(date, location) {
  try {
    const phase = skyPhaseFromSun(sunAltitudeAt(date, location));
    return phase.id === "day" ? "a esa hora es de día en tu ubicación" : phase.id === "night" ? "a esa hora es de noche cerrada en tu ubicación" : `a esa hora hay ${phase.label.toLowerCase()} en tu ubicación`;
  } catch {
    return "";
  }
}

export default function SkyEventsTimeline({ location, hemisphere, onPreview, now }) {
  const [category, setCategory] = useState("all");
  const reference = now ?? new Date();
  const { events: source, status, error } = useAstroEvents(location, reference);
  const categories = ["all", ...new Set(source.map((event) => event.category))];
  const referenceMinute = Math.floor(reference.getTime() / 60000);
  const events = useMemo(() => upcomingEvents(source, new Date(referenceMinute * 60000)).filter((event) =>
    (category === "all" || event.category === category) &&
    (!event.hemispheres || event.hemispheres.includes(hemisphere)),
  ), [source, category, hemisphere, referenceMinute]);

  const visibilityNotice = (event) => {
    if (event.visibility === "Todos") return "Visibilidad general; ajustada por horizonte y clima.";
    if (event.visibility === "Mejor desde latitudes norte") {
      return location.lat > 0 ? "Favorecido por tu latitud norte." : "Puede ser menos favorable desde tu latitud sur.";
    }
    if (event.visibility === "Mejor desde latitudes sur") {
      return location.lat < 0 ? "Favorecido por tu latitud sur." : "Puede ser menos favorable desde tu latitud norte.";
    }
    if (event.visibility === "Visible desde tu ubicación") return "Calculado para tus coordenadas: visible desde tu ubicación.";
    if (event.visibility === "No visible desde tu ubicación") return "Calculado para tus coordenadas: no se ve desde tu ubicación.";
    if (event.visibility === "Solo zonas de sombra") return "Solo visible en el trayecto de sombra; verificar mapa oficial.";
    return "Verificar visibilidad desde las coordenadas elegidas.";
  };

  return (
    <section className="sky-events">
      <header><div><p className="eyebrow">Calendario astronómico</p><h2>Próximas fechas</h2></div>
        <label>Categoría
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => <option key={item} value={item}>{item === "all" ? "Todas" : item}</option>)}
          </select>
        </label>
      </header>
      {status === "error" && <p className="sky-events__empty" role="alert">{error} Se muestran eventos de referencia.</p>}
      {events.length === 0 ? <p className="sky-events__empty">No hay eventos para este hemisferio y categoría.</p> :
        <ol>{events.map((event) => {
          const time = formatInZone(event.date, location.timeZone);
          const localSky = localSkyAt(new Date(event.date), location);
          return (
            <li key={event.id}>
              <div className="sky-events__when tabular-nums">
                <time dateTime={event.date}>{time.local}</time>
                <span className="sky-events__countdown">{relativeText(minutesUntil(event.date, reference))}</span>
              </div>
              <div><b>{event.title}</b><span>{event.category}</span><p>{event.summary}</p><small className="tabular-nums">{time.offset} · {location.timeZone} · UTC {time.isoUtc.slice(0, 16).replace("T", " ")}</small>{localSky && <small>{localSky[0].toUpperCase() + localSky.slice(1)}.</small>}<em>{visibilityNotice(event)}</em>
                {event.safety && <small className="sky-events__safety">⚠️ {event.safety}</small>}
                {event.source && <a className="sky-events__source" href={event.source} target="_blank" rel="noreferrer">{event.sourceLabel} ↗</a>}
                {onPreview && <button type="button" className="sky-events__preview" onClick={() => onPreview(event.date)}>Ver el cielo en esta fecha</button>}</div>
            </li>
          );
        })}</ol>}
    </section>
  );
}
