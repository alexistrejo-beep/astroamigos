import { approximateTransit, illuminationPercent, lunarInterference, minutesBetween, observationGuide } from "../../utils/lunarObservation";
import { formatDuration, formatInstantInZone } from "../../utils/dateFormatting";

export default function MoonObservationSections({ selected, timeZone, hemisphere }) {
  const rise = selected.riseSet?.rise;
  const set = selected.riseSet?.set;
  const transit = approximateTransit(rise, set);
  const guide = observationGuide({
    illumination: selected.state.illumination,
    waxing: selected.state.waxing,
    hemisphere,
  });

  return (
    <div className="moon-dashboard__observations">
      <section className="moon-dashboard__section" aria-labelledby="observe-duration-title">
        <p className="moon-dashboard__section-kicker">Planificación</p>
        <h3 id="observe-duration-title">Cuánto se puede observar</h3>
        <dl className="moon-dashboard__metrics">
          <div><dt>Salida</dt><dd>{formatInstantInZone(rise, timeZone)}</dd></div>
          <div><dt>Paso / culminación*</dt><dd>{formatInstantInZone(transit, timeZone)}</dd></div>
          <div><dt>Puesta</dt><dd>{formatInstantInZone(set, timeZone)}</dd></div>
          <div><dt>Presencia nocturna aprox.</dt><dd>{formatDuration(minutesBetween(rise, set))}</dd></div>
        </dl>
        <p>Interferencia por brillo lunar: <strong>{lunarInterference(selected.state.illumination)}</strong> ({illuminationPercent(selected.state.illumination)} iluminada).</p>
        <small>*Paso orientativo entre salida y puesta, no un tránsito astronómico preciso.</small>
      </section>
      <section className="moon-dashboard__section" aria-labelledby="observe-targets-title">
        <p className="moon-dashboard__section-kicker">Guía visual</p>
        <h3 id="observe-targets-title">Qué hay para observar</h3>
        <p>{guide.phaseText}</p>
        <ul className="moon-dashboard__targets">{guide.targets.map((target) => <li key={target}>{target}</li>)}</ul>
        <p className="moon-dashboard__hemisphere">{guide.hemisphereText}</p>
      </section>
    </div>
  );
}
