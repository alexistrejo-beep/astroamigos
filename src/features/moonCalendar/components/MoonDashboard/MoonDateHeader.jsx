import { formatCalendarDate, formatInstantInZone } from "../../utils/dateFormatting";

export default function MoonDateHeader({ selected, now, timeZone, locationName }) {
  return (
    <header className="moon-dashboard__header">
      <div>
        <p className="moon-dashboard__eyebrow">Calendario Lunar · {locationName}</p>
        <h2>{formatCalendarDate(selected.year, selected.month, selected.day)}</h2>
      </div>
      <div className="moon-dashboard__today">
        <span>Hoy en tiempo real</span>
        <strong>{formatInstantInZone(now, timeZone, true)}</strong>
        <time dateTime={now.toISOString()}>{formatInstantInZone(now, timeZone)} · {timeZone}</time>
      </div>
    </header>
  );
}
