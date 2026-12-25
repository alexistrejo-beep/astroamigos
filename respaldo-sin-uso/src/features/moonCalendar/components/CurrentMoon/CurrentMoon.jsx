import { formatCalendarDate, formatDayMonth, formatTime } from "../../../../shared/time/zonedTime";
import { QUARTER_NAMES, formatDays, formatDegrees, formatKm, formatPercent } from "../../utils/phaseNames";
import AnimatedMoonPhase from "../AnimatedMoonPhase/AnimatedMoonPhase";
import MoonGlyph from "../MoonGlyph/MoonGlyph";
import "./CurrentMoon.css";

const SYNODIC_DAYS = 29.53;
const HEMI_SOURCE = { location: "según tu ubicación", manual: "elegido por ti", default: "por defecto" };

/**
 * Luna de la fecha seleccionada en el calendario (o "ahora" si es hoy):
 * lunita animada, fase, iluminación, edad, distancia y próximas fases principales.
 */
export default function CurrentMoon({
  moon, day, isToday, hemisphere, hemisphereSource, timeZone,
  onHemisphere, onPrevDay, onNextDay, onToday,
}) {
  if (moon.status === "error") {
    return <p className="current-moon current-moon--error" role="alert">No se pudo calcular la fase. {moon.error}</p>;
  }
  if (moon.status !== "success") {
    return <p className="current-moon current-moon--empty">Elige un día del calendario para ver su Luna.</p>;
  }

  const { state, instant } = moon;
  const similarRepeat = new Date(instant.getTime() + SYNODIC_DAYS * 86400000);
  const when = isToday
    ? `Ahora · ${formatTime(instant, timeZone)}`
    : `${formatCalendarDate(day.year, day.month, day.day)} · mediodía`;

  return (
    <section className="current-moon" aria-labelledby="current-moon-title">
      <div className="current-moon__visual">
        <AnimatedMoonPhase
          phase={moon.phase}
          illumination={moon.illumination}
          phaseName={moon.phaseName}
          hemisphere={hemisphere}
          size={210}
        />
        <div className="current-moon__hemi" role="radiogroup" aria-label="Orientación de la Luna">
          {[["north", "Norte"], ["south", "Sur"]].map(([id, label]) => (
            <button key={id} type="button" role="radio" aria-checked={hemisphere === id} className={hemisphere === id ? "active" : ""} onClick={() => onHemisphere(id)}>
              Hemisferio {label}
            </button>
          ))}
          <small>{HEMI_SOURCE[hemisphereSource]}</small>
        </div>
      </div>

      <div className="current-moon__info">
        <div className="current-moon__nav">
          <button type="button" onClick={onPrevDay} aria-label="Día anterior">‹ Día</button>
          <p className="eyebrow" aria-live="polite">{when} ({timeZone})</p>
          <button type="button" onClick={onNextDay} aria-label="Día siguiente">Día ›</button>
          {!isToday && <button type="button" className="current-moon__now" onClick={onToday}>Volver a hoy</button>}
        </div>

        <h2 id="current-moon-title" aria-live="polite">{moon.phaseName}</h2>
        <p className="current-moon__trend">
          {state.waxing ? "Creciendo hacia Luna llena" : "Menguando hacia Luna nueva"}
          {moon.event && <> · <b>{QUARTER_NAMES[moon.event.quarter]} exacta a las {formatTime(moon.event.date, timeZone)}</b></>}
        </p>

        <dl className="current-moon__stats mono">
          <div><dt>ILUMINACIÓN</dt><dd>{formatPercent(state.illumination)}</dd></div>
          <div><dt>EDAD</dt><dd>{formatDays(state.ageDays)}</dd></div>
          <div><dt>DISTANCIA</dt><dd>{formatKm(state.distanceKm)}</dd></div>
          <div><dt>ÁNGULO DE FASE</dt><dd>{formatDegrees(state.phaseAngle)}</dd></div>
          <div><dt>CICLO SINÓDICO</dt><dd>29,53 d</dd></div>
          <div><dt>FASE SIMILAR</dt><dd>≈ 29–30 d · {formatDayMonth(similarRepeat, timeZone)}</dd></div>
        </dl>

        <h3>Próximas fases principales {isToday ? "" : "desde esta fecha"}</h3>
        <ul className="current-moon__next">
          {moon.nextQuarters.map((q) => (
            <li key={q.date.toISOString()}>
              <MoonGlyph illumination={[0, 0.5, 1, 0.5][q.quarter]} waxing={q.quarter < 2} hemisphere={hemisphere} size={26} />
              <span>{QUARTER_NAMES[q.quarter]}</span>
              <span className="mono">{formatDayMonth(q.date, timeZone)} · {formatTime(q.date, timeZone)}</span>
            </li>
          ))}
        </ul>
        <p className="current-moon__note">
          {isToday ? "Calculado para este momento." : "Calculado a mediodía local del día elegido."} Edad = días desde la última Luna nueva.
          Distancia de centro a centro entre la Tierra y la Luna. Desde el hemisferio sur la Luna se ve girada 180°; el dibujo es simplificado.
        </p>
      </div>
    </section>
  );
}
