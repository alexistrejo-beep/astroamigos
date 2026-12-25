import { useId } from "react";
import { EXPLANATION_MODES } from "../../data/spaceTelescopesData";
import "./KidsModeToggle.css";

const OPTIONS = [
  { mode: EXPLANATION_MODES.SCIENCE, icon: "🔭", label: "Explicación científica" },
  { mode: EXPLANATION_MODES.KIDS, icon: "🧸", label: "Explicación para niños" },
];

/** Selector de dos opciones entre explicación científica y para niños. Navegable con flechas. */
export default function KidsModeToggle({ mode, onChange, compact = false, label = "Tipo de explicación" }) {
  const labelId = useId();

  const handleKeyDown = (event) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const next = mode === EXPLANATION_MODES.KIDS ? EXPLANATION_MODES.SCIENCE : EXPLANATION_MODES.KIDS;
    onChange?.(next);
    event.currentTarget.querySelector(`[data-mode="${next}"]`)?.focus();
  };

  return (
    <div className={`kids-toggle${compact ? " kids-toggle--compact" : ""}`}>
      {!compact && <span id={labelId} className="kids-toggle__label">{label}</span>}
      <div className="kids-toggle__track" role="radiogroup" aria-labelledby={compact ? undefined : labelId} aria-label={compact ? label : undefined} onKeyDown={handleKeyDown}>
        <span className={`kids-toggle__thumb${mode === EXPLANATION_MODES.KIDS ? " is-kids" : ""}`} aria-hidden="true" />
        {OPTIONS.map((option) => {
          const checked = mode === option.mode;
          return (
            <button
              key={option.mode}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              data-mode={option.mode}
              className={checked ? "is-active" : ""}
              onClick={() => onChange?.(option.mode)}
            >
              <span aria-hidden="true">{option.icon}</span> {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
