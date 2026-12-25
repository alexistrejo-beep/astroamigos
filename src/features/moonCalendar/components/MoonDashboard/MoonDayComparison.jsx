import { approximateTransit, cycleVariation, illuminationPercent, minutesBetween } from "../../utils/lunarObservation";
import { formatCalendarDate, formatDuration, formatInstantInZone } from "../../utils/dateFormatting";

function TimeValue({ value, timeZone }) {
  return <strong className="mono">{formatInstantInZone(value, timeZone)}</strong>;
}

export default function MoonDayComparison({ previous, selected, timeZone }) {
  const cards = [
    { label: "Día anterior", date: previous },
    { label: "Día actual", date: selected },
  ];

  return (
    <section className="moon-dashboard__section moon-dashboard__comparison-section" aria-labelledby="moon-comparison-title">
      <div className="moon-dashboard__section-heading">
        <p>Comparación rápida</p>
        <h3 id="moon-comparison-title">Ayer vs. hoy seleccionado</h3>
      </div>
      <div className="moon-dashboard__comparison">
        {cards.map((card) => {
          const rise = card.date.riseSet?.rise;
          const set = card.date.riseSet?.set;
          const transit = approximateTransit(rise, set);
          return (
            <article className="moon-dashboard__day-card" key={card.label}>
              <span className="moon-dashboard__day-label">{card.label}</span>
              <h4>{formatCalendarDate(card.date.year, card.date.month, card.date.day, false)}</h4>
              <dl>
                <div><dt>Fase</dt><dd>{card.date.name}</dd></div>
                <div><dt>Iluminación</dt><dd className="mono">{illuminationPercent(card.date.state.illumination)}</dd></div>
                <div><dt>Salida</dt><dd><TimeValue value={rise} timeZone={timeZone} /></dd></div>
                <div><dt>Culminación*</dt><dd><TimeValue value={transit} timeZone={timeZone} /></dd></div>
                <div><dt>Puesta</dt><dd><TimeValue value={set} timeZone={timeZone} /></dd></div>
                <div><dt>Presencia</dt><dd className="mono">{formatDuration(minutesBetween(rise, set))}</dd></div>
              </dl>
            </article>
          );
        })}
        <aside className="moon-dashboard__variation">
          <span>Variación del ciclo</span>
          <strong className="mono">{cycleVariation(selected.state.illumination, previous.state.illumination)}</strong>
          <small>*Culminación orientativa entre salida y puesta.</small>
        </aside>
      </div>
    </section>
  );
}
