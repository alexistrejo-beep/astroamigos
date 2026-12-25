import { formatEventDate,formatEventTime } from "../../utils/timezoneFormatter";
import "./SkyEventCard.css";

const CATEGORY_LABEL={seasons:"Estación",meteor:"Meteoros",eclipses:"Eclipse",planets:"Planetas"};

export default function SkyEventCard({ event, timeZone, latitude }) {
  const hemisphere = latitude < 0 ? "sur" : "norte";
  const visibilityNote = hemisphere === "sur"
    ? "Nota hemisferio sur: la visibilidad puede variar por fecha, horizonte y contaminación lumínica."
    : "Nota hemisferio norte: la visibilidad puede variar por fecha, horizonte y contaminación lumínica.";
  return (
    <article className="sky-event-card">
      <div className="sky-event-card__meta"><span>{CATEGORY_LABEL[event.category]}</span><time dateTime={event.date}>{formatEventDate(event.date,timeZone)}</time></div>
      <h2>{event.title}</h2>
      <p className="sky-event-card__time mono">{formatEventTime(event.date,timeZone)} · hora local ({timeZone})</p>
      <p>{event.summary}</p>
      <p className="sky-event-card__visibility">{visibilityNote}</p>
      {event.safety && <p className="sky-event-card__safety"><strong>Seguridad visual:</strong> {event.safety}</p>}
      <a href={event.source} target="_blank" rel="noreferrer">{event.sourceLabel} ↗</a>
    </article>
  );
}
