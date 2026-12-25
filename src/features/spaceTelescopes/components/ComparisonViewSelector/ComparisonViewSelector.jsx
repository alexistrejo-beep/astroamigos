import { COMPARISON_VIEW_OPTIONS } from "../../data/telescopeComparisons";
import "./ComparisonViewSelector.css";

/** Selector de vista: Deslizar / Lado a lado / Alternar. */
export default function ComparisonViewSelector({ view, onChange }) {
  return (
    <div className="comparison-view-selector" role="group" aria-label="Forma de comparar">
      {COMPARISON_VIEW_OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={view === option.id}
          className={view === option.id ? "is-active" : ""}
          onClick={() => onChange?.(option.id)}
        >
          <span aria-hidden="true">{option.icon}</span> {option.label}
        </button>
      ))}
    </div>
  );
}
