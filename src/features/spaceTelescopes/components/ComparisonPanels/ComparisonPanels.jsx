import { useState } from "react";
import { COMPARISON_VIEWS } from "../../data/telescopeComparisons";
import { parseAspectRatio } from "../../utils/telescopeUtils";
import ComparisonHalfImage from "../ComparisonHalfImage/ComparisonHalfImage";
import "./ComparisonPanels.css";

function Caption({ item, isKids }) {
  return (
    <figcaption>
      <strong>{isKids ? item?.kidsLabel ?? item?.label : item?.label}</strong>
      {!isKids && <span>{item?.mode}{item?.year ? ` · ${item.year}` : ""}</span>}
    </figcaption>
  );
}

/** Vistas "Lado a lado" y "Alternar" de un par de imágenes. */
export default function ComparisonPanels({ view, src, aspectRatio, before, after, isKids = false, onError }) {
  const [showAfter, setShowAfter] = useState(false);
  const ratio = parseAspectRatio(aspectRatio);

  if (view === COMPARISON_VIEWS.TOGGLE) {
    const current = showAfter ? after : before;
    const next = showAfter ? before : after;
    return (
      <div className="comparison-panels comparison-panels--toggle" style={{ "--ratio": ratio }}>
        <figure>
          <div className="comparison-panels__frame">
            <div className={`comparison-panels__layer${showAfter ? "" : " is-visible"}`}>
              <ComparisonHalfImage src={src} side="left" alt={`${before?.label}: ${before?.mode}`} onError={onError} eager />
            </div>
            <div className={`comparison-panels__layer${showAfter ? " is-visible" : ""}`}>
              <ComparisonHalfImage src={src} side="right" alt={`${after?.label}: ${after?.mode}`} onError={onError} eager />
            </div>
          </div>
          <Caption item={current} isKids={isKids} />
        </figure>
        <button type="button" className="comparison-panels__switch" onClick={() => setShowAfter((value) => !value)} aria-live="polite">
          ⟳ {isKids ? "Cambiar de foto" : "Cambiar a"}: <strong>{isKids ? next?.kidsLabel ?? next?.label : next?.label}</strong>
        </button>
      </div>
    );
  }

  return (
    <div className="comparison-panels comparison-panels--side" style={{ "--ratio": ratio }}>
      {[["left", before], ["right", after]].map(([side, item]) => (
        <figure key={side}>
          <div className="comparison-panels__frame">
            <ComparisonHalfImage src={src} side={side} alt={`${item?.label}: ${item?.mode}`} onError={onError} />
          </div>
          <Caption item={item} isKids={isKids} />
        </figure>
      ))}
    </div>
  );
}
