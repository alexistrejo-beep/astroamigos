import { HEMISPHERE_NOTE, MOON_SOURCES, PHASE_STEPS, WHY_PHASES } from "../../data/moonGuide";
import MoonGlyph from "../MoonGlyph/MoonGlyph";
import "./PhaseGuide.css";

const illuminationAt = (angle) => (1 - Math.cos((angle * Math.PI) / 180)) / 2;

/** Guía educativa: por qué hay fases, las 8 fases y el efecto del hemisferio. */
export default function PhaseGuide({ hemisphere, hemisphereSource, onHemisphere }) {
  return (
    <section className="phase-guide" aria-labelledby="phase-guide-title">
      <div className="phase-guide__head">
        <div>
          <p className="eyebrow">Aprende</p>
          <h2 id="phase-guide-title">¿Por qué cambia la Luna?</h2>
        </div>
        <div className="phase-guide__hemi" role="radiogroup" aria-label="Hemisferio para el dibujo">
          {[["north", "Hemisferio norte"], ["south", "Hemisferio sur"]].map(([id, label]) => (
            <button key={id} type="button" role="radio" aria-checked={hemisphere === id} className={hemisphere === id ? "active" : ""} onClick={() => onHemisphere(id)}>
              {label}
            </button>
          ))}
          <small>{hemisphereSource === "location" ? "según tu ubicación" : hemisphereSource === "manual" ? "elegido por ti" : "por defecto"}</small>
        </div>
      </div>
      <p className="phase-guide__why">{WHY_PHASES}</p>

      <ol className="phase-guide__steps">
        {PHASE_STEPS.map((s) => (
          <li key={s.name}>
            <MoonGlyph illumination={illuminationAt(s.angle)} waxing={s.angle < 180} hemisphere={hemisphere} size={52} />
            <strong>{s.name}</strong>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>
      <p className="phase-guide__note">{HEMISPHERE_NOTE}</p>

      <div className="phase-guide__sources">
        <span>Fuentes:</span>
        {MOON_SOURCES.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a>)}
      </div>
    </section>
  );
}
