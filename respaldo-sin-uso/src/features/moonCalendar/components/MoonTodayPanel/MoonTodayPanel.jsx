import AnimatedMoonPhase from "../AnimatedMoonPhase/AnimatedMoonPhase";
import MoonGlyph from "../MoonGlyph/MoonGlyph";
import { formatDays, formatKm } from "../../utils/phaseNames";
import { formatExactDate, formatTime } from "../../../astroHub/utils/dateUtils";
import { lunarInterference } from "../../utils/moonInterference";
import { PHASE_STAGES, describeMoonLook, isSupermoonDistance } from "../../utils/moonLook";
import "./MoonTodayPanel.css";

const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);

function untilText(from, to) {
  if (!from || !to) return "";
  const hours = (to.getTime() - from.getTime()) / 3600000;
  if (hours <= 0) return "";
  if (hours < 24) return `faltan ${Math.round(hours)} h`;
  const days = Math.round(hours / 24);
  return `faltan ${days} ${days === 1 ? "día" : "días"}`;
}

/**
 * Fase lunar del día activo (hoy, o el elegido en el calendario): imagen, datos,
 * cómo se ve a simple vista / binoculares / telescopio y explicación para niños.
 */
export default function MoonTodayPanel({ lunar, kidsEnabled, onKidsChange }) {
  const calendar = lunar?.calendar;
  const hemisphere = lunar?.hemisphere ?? "south";
  const timeZone = lunar?.location?.timeZone;

  if (!lunar || lunar.status !== "success") {
    return (
      <section className="moon-today moon-today--state" aria-live="polite">
        <p className="moon-today__kicker">Fase lunar</p>
        <p>{lunar?.status === "error" ? `No se pudo calcular la fase lunar. ${lunar.error ?? ""}` : "Calculando la fase lunar del día…"}</p>
      </section>
    );
  }

  const { moon, selected } = lunar;
  const { state } = moon;
  const look = describeMoonLook({ phaseAngle: state.phaseAngle, illumination: moon.illumination, hemisphere });
  const interference = lunarInterference(moon.illumination);
  const pct = Math.round(moon.illumination * 100);
  const dayDate = new Date(Date.UTC(selected.year, selected.month - 1, selected.day, 15));
  const fullDate = capitalize(formatExactDate(dayDate, timeZone));
  const isToday = calendar?.isToday;
  const nextFull = lunar.nextFull;
  const supermoon = nextFull && isSupermoonDistance(nextFull.distanceKm);
  const nextFullLabel = nextFull
    ? `${capitalize(formatExactDate(nextFull.date, timeZone))}, ${formatTime(nextFull.date, timeZone)}`
    : "—";

  return (
    <section className="moon-today" aria-labelledby="moon-today-title">
      <header className="moon-today__header">
        <div>
          <p className="moon-today__kicker">{isToday ? "Fase lunar de hoy" : "Fase lunar del día elegido"}</p>
          <h2 id="moon-today-title">{moon.phaseName}</h2>
          <p className="moon-today__date tabular-nums">
            <time dateTime={selected.key}>{fullDate}</time> · {lunar.location?.name}
          </p>
        </div>
        <button
          type="button"
          className={`moon-today__kids-toggle${kidsEnabled ? " is-on" : ""}`}
          aria-pressed={kidsEnabled}
          onClick={() => onKidsChange?.(!kidsEnabled)}
        >
          <span aria-hidden="true">🧒</span> Explicación para niños
        </button>
      </header>

      <div className="moon-today__hero">
        <div className="moon-today__visual">
          <AnimatedMoonPhase phase={moon.phase} illumination={moon.illumination} phaseName={moon.phaseName} hemisphere={hemisphere} size={230} />
          {calendar && (
            <div className="moon-today__stepper" role="group" aria-label="Recorrer días">
              <button type="button" onClick={() => calendar.stepDay(-1)} aria-label="Día anterior">‹ Anterior</button>
              <button type="button" onClick={calendar.goToday} disabled={isToday} aria-label="Volver a hoy">Hoy</button>
              <button type="button" onClick={() => calendar.stepDay(1)} aria-label="Día siguiente">Siguiente ›</button>
            </div>
          )}
        </div>

        <dl className="moon-today__facts">
          <div className="moon-today__fact moon-today__fact--big">
            <dt>Iluminación</dt>
            <dd className="tabular-nums">{pct} %</dd>
            <span className="moon-today__bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
          </div>
          <div className="moon-today__fact"><dt>Fase</dt><dd>{moon.phaseName}{state.waxing ? " · creciendo" : " · menguando"}</dd></div>
          <div className="moon-today__fact"><dt>Edad lunar</dt><dd className="tabular-nums">{formatDays(state.ageDays)}</dd></div>
          <div className="moon-today__fact moon-today__fact--dist"><dt>Distancia a la Tierra</dt><dd className="tabular-nums">{formatKm(state.distanceKm)}</dd></div>
          <div className={`moon-today__fact moon-today__fact--wide${supermoon ? " is-super" : ""}`}>
            <dt>Próxima Luna llena {supermoon && <b className="moon-today__badge">Superluna</b>}</dt>
            <dd className="tabular-nums">{nextFullLabel}</dd>
            {nextFull && <small className="tabular-nums">{untilText(moon.instant, nextFull.date)}{supermoon ? ` · ${formatKm(nextFull.distanceKm)}: más cerca y algo más grande y brillante` : ""}</small>}
          </div>
          <div className={`moon-today__fact moon-today__fact--full moon-today__fact--${interference.tone}`}>
            <dt>Luz lunar para observar estrellas</dt>
            <dd>Interferencia {interference.label.toLowerCase()}</dd>
          </div>
        </dl>
      </div>

      {kidsEnabled && (
        <aside className="moon-today__kids" aria-label="Explicación para niños">
          <span className="moon-today__kids-icon" aria-hidden="true">🌝</span>
          <div>
            <h3>{look.kids.title}</h3>
            <p>{look.kids.text}</p>
            <p className="moon-today__kids-fun">✨ {look.kids.fun}</p>
          </div>
        </aside>
      )}

      <h3 className="moon-today__subtitle">Cómo se ve {isToday ? "esta noche" : "ese día"}</h3>
      <div className="moon-today__look">
        <article><span aria-hidden="true">🌔</span><h4>Apariencia</h4><p>{look.apariencia}</p></article>
        <article><span aria-hidden="true">💡</span><h4>Brillo</h4><p>{look.brillo}</p></article>
        <article><span aria-hidden="true">👀</span><h4>A simple vista</h4><p>{look.simpleVista}</p></article>
        <article><span aria-hidden="true">🔍</span><h4>Con binoculares</h4><p>{look.binoculares}</p></article>
        <article><span aria-hidden="true">🔭</span><h4>Con telescopio</h4><p>{look.telescopio}</p></article>
        <article><span aria-hidden="true">⭐</span><h4>Estrellas débiles</h4><p>{look.estrellasDebiles}</p></article>
      </div>

      <h3 className="moon-today__subtitle">Las fases y dónde estamos</h3>
      <ol className="moon-today__stages">
        {PHASE_STAGES.map((stage, index) => (
          <li key={stage.id} className={index === look.stage ? "is-current" : ""} aria-current={index === look.stage ? "step" : undefined}>
            <MoonGlyph illumination={stage.illumination} waxing={stage.waxing} hemisphere={hemisphere} size={42} />
            <span>{stage.name}</span>
          </li>
        ))}
      </ol>
      <p className="moon-today__note">Vista {hemisphere === "south" ? "desde el Hemisferio Sur: la parte creciente se ilumina por la izquierda" : "desde el Hemisferio Norte: la parte creciente se ilumina por la derecha"}. Hoy la luz está del lado {look.litSide}.</p>
    </section>
  );
}
