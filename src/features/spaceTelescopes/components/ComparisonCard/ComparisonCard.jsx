import { useEffect, useState } from "react";
import { COMPARISON_VIEWS } from "../../data/telescopeComparisons";
import { getSafeUrl } from "../../utils/telescopeUtils";
import ComparisonPanels from "../ComparisonPanels/ComparisonPanels";
import ComparisonSlider from "../ComparisonSlider/ComparisonSlider";
import ComparisonViewSelector from "../ComparisonViewSelector/ComparisonViewSelector";
import FieldOfViewCompare from "../FieldOfViewCompare/FieldOfViewCompare";
import "./ComparisonCard.css";

function ImageViewer({ comparison, view, isKids }) {
  const [failed, setFailed] = useState(false);
  const src = getSafeUrl(comparison?.image?.src);

  useEffect(() => setFailed(false), [comparison?.id]);

  if (!src || failed) {
    const sourceUrl = getSafeUrl(comparison?.image?.sourceUrl);
    return (
      <div className="comparison-card__fallback" role="status">
        <span aria-hidden="true">🔭</span>
        <p>No pudimos cargar las fotos en este momento. Revisa tu conexión e inténtalo más tarde.</p>
        {sourceUrl && <a href={sourceUrl} target="_blank" rel="noopener noreferrer">Ver la imagen original ↗</a>}
      </div>
    );
  }

  const shared = {
    src,
    aspectRatio: comparison.image?.halfAspectRatio,
    before: comparison.before,
    after: comparison.after,
    isKids,
    onError: () => setFailed(true),
  };

  return view === COMPARISON_VIEWS.SLIDER ? <ComparisonSlider {...shared} /> : <ComparisonPanels {...shared} view={view} />;
}

/** Tarjeta de una comparación: visor interactivo + qué cambia + beneficio científico, según el modo. */
export default function ComparisonCard({ comparison, isKids = false, view = COMPARISON_VIEWS.SLIDER, onViewChange }) {
  if (!comparison) return null;
  const text = isKids ? comparison.kids : comparison.science;
  const isImagePair = comparison.kind === "image-pair";
  const sourceUrl = getSafeUrl(comparison.image?.sourceUrl);

  return (
    <article className={`comparison-card${isKids ? " is-kids" : ""}`} style={{ "--accent": comparison.accent }}>
      <header className="comparison-card__header">
        <div>
          <p className="comparison-card__category">{comparison.category}</p>
          <h3>{comparison.title}</h3>
          <p className="comparison-card__target">{comparison.target}</p>
        </div>
        {isImagePair && <ComparisonViewSelector view={view} onChange={onViewChange} />}
      </header>

      {isImagePair && !isKids && (
        <p className="comparison-card__versus">
          <span>{comparison.before?.label}</span> <em>{comparison.before?.mode}</em>
          <b aria-hidden="true">vs.</b>
          <span>{comparison.after?.label}</span> <em>{comparison.after?.mode}</em>
        </p>
      )}

      <div className="comparison-card__viewer">
        {isImagePair ? (
          <ImageViewer comparison={comparison} view={view} isKids={isKids} />
        ) : (
          <FieldOfViewCompare footprints={comparison.footprints} moonDiameterDeg={comparison.moonDiameterDeg} isKids={isKids} />
        )}
      </div>

      <p className="comparison-card__summary" aria-live="polite">{text?.summary}</p>

      <div className="comparison-card__columns">
        <section>
          <h4>{isKids ? "¿Qué cambia?" : "Qué cambia en la imagen"}</h4>
          <ul>{(text?.changes ?? []).map((change) => <li key={change}>{change}</li>)}</ul>
        </section>
        <section className="comparison-card__benefit">
          <h4>{isKids ? "¿Para qué sirve?" : "Cómo beneficia a la ciencia"}</h4>
          <p>{text?.benefit}</p>
        </section>
      </div>

      {comparison.image?.credit && (
        <p className="comparison-card__credit">
          Imagen: {comparison.image.credit} · {comparison.image.license}
          {sourceUrl && <> · <a href={sourceUrl} target="_blank" rel="noopener noreferrer">fuente ↗</a></>}
        </p>
      )}
    </article>
  );
}
