import { useState } from "react";
import { REVEAL_STAGES } from "../../data/fundraiserCampaigns";
import { useAnimatedNumber } from "../../hooks/useAnimatedNumber";
import { getRevealStage } from "../../utils/progress";
import TelescopeArt from "../TelescopeArt/TelescopeArt";
import "./TelescopeProgressReveal.css";

/**
 * Imagen del telescopio que se va "cargando" según el porcentaje recaudado (0 → 100 %).
 *
 * Capas: cielo (las estrellas se encienden) → boceto de plano (siempre visible, se atenúa) →
 * ilustración a color recortada con clip-path desde abajo, con desenfoque y saturación ligados
 * al avance → línea de escaneo en el borde → destello y estrellas al llegar al 100 %.
 * Con `imageUrl` (https) usa esa foto: silueta oscura de fondo y la foto nítida revelándose encima.
 */
export default function TelescopeProgressReveal({
  percent = 0,
  art = "refractor",
  imageUrl = "",
  size = "lg",
  isKids = false,
  animateFrom = 0,
  label,
}) {
  const shown = useAnimatedNumber(Math.min(100, Math.max(0, Number(percent) || 0)), { from: animateFrom });
  const [photoFailed, setPhotoFailed] = useState(false);
  const usePhoto = Boolean(imageUrl) && !photoFailed;

  const p = shown / 100;
  const complete = shown >= 99.95;
  const stage = getRevealStage(Math.floor(shown + 0.05));
  const stageIndex = REVEAL_STAGES.indexOf(stage);

  const style = {
    "--p": p,
    "--reveal": `${(100 - shown).toFixed(2)}%`,
    "--blur": `${((1 - p) * 5).toFixed(2)}px`,
    "--sat": (0.35 + 0.65 * p).toFixed(3),
    "--sketch": (0.95 - 0.55 * p).toFixed(3),
  };

  return (
    <figure
      className={`tpr tpr--${size}${complete ? " is-complete" : ""}${usePhoto ? " is-photo" : ""}`}
      style={style}
      aria-label={label ?? `Imagen del telescopio revelada al ${Math.round(percent)} %`}
    >
      <div className="tpr__stage">
        <div className="tpr__sky" aria-hidden="true" />

        {/* Boceto / silueta */}
        <div className="tpr__layer tpr__layer--sketch" aria-hidden="true">
          {usePhoto ? <img src={imageUrl} alt="" className="tpr__photo tpr__photo--silhouette" /> : <TelescopeArt art={art} variant="sketch" />}
        </div>

        {/* Imagen terminada que se va revelando */}
        <div className="tpr__layer tpr__layer--color" aria-hidden="true">
          {usePhoto ? (
            <img src={imageUrl} alt="" className="tpr__photo" onError={() => setPhotoFailed(true)} />
          ) : (
            <TelescopeArt art={art} variant="color" />
          )}
        </div>

        {!complete && shown > 0.5 && <span className="tpr__scan" aria-hidden="true" />}
        {complete && (
          <div className="tpr__sparkles" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} style={{ left: `${8 + i * 9}%`, top: `${10 + ((i * 37) % 60)}%`, animationDelay: `${i * 0.22}s` }} />
            ))}
          </div>
        )}

        <span className="tpr__percent tabular-nums" aria-hidden="true">{Math.floor(shown)}%</span>
      </div>

      {size !== "sm" && (
        <figcaption className="tpr__caption">
          <ol className="tpr__stages" aria-label="Etapas de la imagen">
            {REVEAL_STAGES.map((item, index) => (
              <li key={item.at} className={index <= stageIndex ? "is-on" : ""} aria-current={index === stageIndex ? "step" : undefined}>
                <span className="tabular-nums">{item.at}%</span>
              </li>
            ))}
          </ol>
          <strong>{isKids ? stage.kids : stage.label}</strong>
          <span>{stage.detail}</span>
          {photoFailed && <em>No se pudo cargar la foto del modelo; se muestra la ilustración.</em>}
        </figcaption>
      )}
    </figure>
  );
}
