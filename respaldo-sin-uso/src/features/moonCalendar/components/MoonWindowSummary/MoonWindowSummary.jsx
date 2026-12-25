import { formatCompactDate, formatDuration, formatTime } from "../../../astroHub/utils/dateUtils";
import { lunarInterference, observationGuide } from "../../utils/moonInterference";
import "./MoonWindowSummary.css";

function minutesBetween(start, end) {
  if (!start || !end) return null;
  let minutes = (end - start) / 60000;
  if (minutes < 0) minutes += 1440;
  return minutes;
}

function transit(rise, set) {
  if (!rise || !set) return null;
  let duration = set - rise;
  if (duration < 0) duration += 86400000;
  return new Date(rise.getTime() + duration / 2);
}

export default function MoonWindowSummary({ data, timeZone, kidsEnabled, onNavigate }) {
  if (!data || data.status !== "success") return null;
  const rise = data.selectedRiseSet?.rise;
  const set = data.selectedRiseSet?.set;
  const previousRise = data.previousRiseSet?.rise;
  const previousSet = data.previousRiseSet?.set;
  const illumination = data.moon.illumination;
  const interference = lunarInterference(illumination);
  const guide = observationGuide(illumination);
  const variation = (illumination - data.previousState.illumination) * 100;

  return (
    <div className="astro-hub-summary">
      <section className="astro-hub-summary__dates">
        <article>
          <span>Día anterior</span>
          <h2>{formatCompactDate(new Date(Date.UTC(data.previous.year, data.previous.month - 1, data.previous.day, 12)), timeZone)}</h2>
          <dl>
            <div><dt>Salida / tránsito / puesta</dt><dd>{formatTime(previousRise,timeZone)} / {formatTime(transit(previousRise,previousSet),timeZone)} / {formatTime(previousSet,timeZone)}</dd></div>
            <div><dt>Iluminación</dt><dd>{Math.round(data.previousState.illumination * 100)} %</dd></div>
          </dl>
        </article>
        <article className="is-current">
          <span>Día actual</span>
          <h2>{formatCompactDate(new Date(Date.UTC(data.selected.year, data.selected.month - 1, data.selected.day, 12)), timeZone)}</h2>
          <dl>
            <div><dt>Salida / tránsito / puesta</dt><dd>{formatTime(rise,timeZone)} / {formatTime(transit(rise,set),timeZone)} / {formatTime(set,timeZone)}</dd></div>
            <div><dt>Iluminación</dt><dd>{Math.round(illumination * 100)} %</dd></div>
          </dl>
        </article>
        <aside><span>Variación del ciclo</span><strong>{variation >= 0 ? "+" : "−"}{Math.abs(variation).toFixed(1)} pts</strong></aside>
      </section>

      <section className="astro-hub-summary__panel">
        <p className="astro-hub-summary__kicker">Cuánto se puede observar</p>
        <h2>Ventana y brillo lunar</h2>
        <dl>
          <div><dt>Salida</dt><dd>{formatTime(rise,timeZone)}</dd></div>
          <div><dt>Paso / culminación*</dt><dd>{formatTime(transit(rise,set),timeZone)}</dd></div>
          <div><dt>Puesta</dt><dd>{formatTime(set,timeZone)}</dd></div>
          <div><dt>Presencia nocturna aprox.</dt><dd>{formatDuration(minutesBetween(rise,set))}</dd></div>
        </dl>
        <p>Brillo lunar / interferencia: <strong>{interference.label}</strong> <span className={`traffic traffic--${interference.tone}`} aria-hidden="true" /></p>
        <small>*Culminación orientativa entre salida y puesta.</small>
      </section>

      <section className="astro-hub-summary__panel">
        <p className="astro-hub-summary__kicker">Qué hay para observar</p>
        <h2>{guide.title}</h2>
        <p>{kidsEnabled ? "Mira primero la Luna y busca dónde cambia más la luz y la sombra." : guide.text}</p>
        <ul>{guide.targets.map((target)=><li key={target}>{target}</li>)}</ul>
        <p>Orientación adaptada al hemisferio activo; ajustala en <b>Mi cielo</b>.</p>
        <div className="astro-hub-summary__traffic" aria-label={`Semáforo de observación ${interference.label}`}>
          <i className={interference.tone === "rojo" ? "active" : ""} /><i className={interference.tone === "amarillo" ? "active" : ""} /><i className={interference.tone === "verde" ? "active" : ""} />
        </div>
      </section>

      <section className="astro-hub-summary__learn">
        <p>Te enseña hoy</p>
        <h2>{kidsEnabled ? "La Luna no cambia de forma" : "Terminador, luz y contraste"}</h2>
        <p>{kidsEnabled ? "Vemos distinta luz reflejada según dónde esté la Luna alrededor de la Tierra." : "El terminador separa luz y sombra; su posición cambia el relieve aparente y el contraste."}</p>
      </section>

      <div className="astro-hub-summary__links">
        <button type="button" onClick={() => onNavigate("cielo")}>Abrir Cielo</button>
        <button type="button" onClick={() => onNavigate("mi-cielo")}>Abrir Mi cielo</button>
        <button type="button" onClick={() => onNavigate("telescopios")}>Abrir Mi telescopio</button>
        <button type="button" onClick={() => onNavigate("galeria")}>Galería compartida</button>
        <button type="button" onClick={() => onNavigate("juego")}>Minijuego astrónomo/a</button>
      </div>
    </div>
  );
}
