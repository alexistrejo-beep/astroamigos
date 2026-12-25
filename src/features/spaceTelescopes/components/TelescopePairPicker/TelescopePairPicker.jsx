import { useId } from "react";
import { PAIR_PRESETS } from "../../data/telescopePhotos";
import { pairKey } from "../../utils/comparisonUtils";
import "./TelescopePairPicker.css";

/**
 * Elegir qué dos telescopios se comparan: accesos rápidos (Hubble vs. Webb, Webb vs. Roman,
 * Hubble vs. Roman) + selectores A / B y botón para intercambiar lados.
 */
export default function TelescopePairPicker({ telescopes, leftId, rightId, onPair, onTelescope, onSwap, isKids = false }) {
  const baseId = useId();
  const activeKey = pairKey(leftId, rightId);

  return (
    <div className="pair-picker">
      <div className="pair-picker__presets" role="group" aria-label="Comparaciones rápidas">
        {PAIR_PRESETS.map((preset) => {
          const active = preset.id === activeKey;
          const a = telescopes.find((telescope) => telescope.id === preset.left);
          const b = telescopes.find((telescope) => telescope.id === preset.right);
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              className={active ? "is-active" : ""}
              style={{ "--a": a?.accent, "--b": b?.accent }}
              onClick={() => onPair(preset.left, preset.right)}
            >
              <span className="pair-picker__dots" aria-hidden="true"><i /><i /></span>
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="pair-picker__selects">
        {[["left", leftId, "A"], ["right", rightId, "B"]].map(([side, value, letter], index) => (
          <div key={side} className="pair-picker__field-wrap">
            {index === 1 && (
              <button type="button" className="pair-picker__swap" onClick={onSwap} aria-label="Intercambiar telescopios A y B" title="Intercambiar lados">
                ⇄
              </button>
            )}
            <label className="pair-picker__field" htmlFor={`${baseId}-${side}`}>
              <span>{isKids ? `Telescopio ${letter}` : `Telescopio ${letter}${side === "left" ? " (se revela)" : " (fondo)"}`}</span>
              <select id={`${baseId}-${side}`} value={value} onChange={(event) => onTelescope(side, event.target.value)}>
                {telescopes.map((telescope) => (
                  <option key={telescope.id} value={telescope.id}>
                    {telescope.name} — {telescope.band}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
