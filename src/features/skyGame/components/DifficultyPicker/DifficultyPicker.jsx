import { DIFFICULTIES } from "../../data/difficulties";
import "./DifficultyPicker.css";

/** Selector de dificultad. `compact` lo muestra como fila de chips (panel lateral). */
export default function DifficultyPicker({ value, onChange, compact = false }) {
  const current = DIFFICULTIES.find((d) => d.id === value);
  return (
    <div className={`difficulty ${compact ? "difficulty--compact" : ""}`}>
      <div className="difficulty__options" role="radiogroup" aria-label="Dificultad">
        {DIFFICULTIES.map((d) => (
          <button
            key={d.id}
            type="button"
            role="radio"
            aria-checked={value === d.id}
            className={`difficulty__option ${value === d.id ? "is-active" : ""}`}
            onClick={() => onChange(d.id)}
            title={d.description}
          >
            <span className="difficulty__symbol" aria-hidden="true">{d.symbol}</span>
            <span className="difficulty__name">{d.name}</span>
            {!compact && <span className="difficulty__desc">{d.description}</span>}
            {!compact && <span className="difficulty__mult mono">PUNTOS ×{d.multiplier}</span>}
          </button>
        ))}
      </div>
      {compact && current && <p className="difficulty__hint">{current.description} <span className="mono">×{current.multiplier}</span></p>}
    </div>
  );
}
