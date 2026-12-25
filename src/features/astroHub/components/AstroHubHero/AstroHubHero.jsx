import { SAGAN_QUOTE } from "../../data/astroHubData";
import { formatCompactDate, formatTime } from "../../utils/dateUtils";
import "./AstroHubHero.css";

export default function AstroHubHero({ now, timeZone, location, kidsEnabled, onKidsChange, redNightMode, onNightModeChange }) {
  return (
    <header className="astro-hub-hero">
      <div>
        <p className="astro-hub-hero__eyebrow">Observatorio integrado</p>
        <h1>Mi Cielo · Cielo y Telescopios</h1>
        <p className="astro-hub-hero__date">{formatCompactDate(now, timeZone)}</p>
        <p className="mono">{formatTime(now, timeZone)} · {timeZone}</p>
        <p>{location.name} · {location.lat}, {location.lon}</p>
      </div>
      <div className="astro-hub-hero__quote">
        <blockquote>«{SAGAN_QUOTE}»</blockquote>
        <cite>— Carl Sagan</cite>
      </div>
      <div className="astro-hub-hero__toggles">
        <label><input type="checkbox" checked={kidsEnabled} onChange={(event) => onKidsChange(event.target.checked)} />Explicación para niños</label>
        <label><input type="checkbox" checked={redNightMode} onChange={(event) => onNightModeChange(event.target.checked)} />Modo nocturno rojo</label>
      </div>
    </header>
  );
}
