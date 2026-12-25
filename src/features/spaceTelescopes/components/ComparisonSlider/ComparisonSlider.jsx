import { useId, useState } from "react";
import { clamp, parseAspectRatio } from "../../utils/telescopeUtils";
import ComparisonHalfImage from "../ComparisonHalfImage/ComparisonHalfImage";
import "./ComparisonSlider.css";

/**
 * Deslizador antes/después. Usa un <input type="range"> invisible encima de la imagen:
 * se puede arrastrar con ratón o dedo y mover con las flechas del teclado.
 */
export default function ComparisonSlider({ src, aspectRatio, before, after, isKids = false, onError }) {
  const [position, setPosition] = useState(50);
  const inputId = useId();
  const ratio = parseAspectRatio(aspectRatio);
  const beforeLabel = isKids ? before?.kidsLabel ?? before?.label : `${before?.label} · ${before?.mode}`;
  const afterLabel = isKids ? after?.kidsLabel ?? after?.label : `${after?.label} · ${after?.mode}`;

  return (
    <div className="comparison-slider" style={{ "--ratio": ratio, "--position": `${position}%` }}>
      <div className="comparison-slider__frame">
        <ComparisonHalfImage src={src} side="right" alt={`${after?.label}: ${after?.mode}`} onError={onError} eager />
        <div className="comparison-slider__before" aria-hidden="true">
          <ComparisonHalfImage src={src} side="left" alt="" onError={onError} eager />
        </div>

        <span className="comparison-slider__label comparison-slider__label--before">{beforeLabel}</span>
        <span className="comparison-slider__label comparison-slider__label--after">{afterLabel}</span>

        <div className="comparison-slider__handle" aria-hidden="true">
          <span>⇆</span>
        </div>

        <label htmlFor={inputId} className="comparison-slider__sr">
          {isKids ? "Mueve para comparar las dos fotos" : `Deslizar para comparar ${before?.label} y ${after?.label}`}
        </label>
        <input
          id={inputId}
          className="comparison-slider__input"
          type="range"
          min="0"
          max="100"
          step="1"
          value={position}
          aria-valuetext={`${position}% ${before?.label}, ${100 - position}% ${after?.label}`}
          onChange={(event) => setPosition(clamp(event.target.value, 0, 100))}
        />
      </div>
      <p className="comparison-slider__hint">{isKids ? "👉 Arrastra la línea para ver la diferencia" : "Arrastra la línea o usa las flechas del teclado"}</p>
    </div>
  );
}
