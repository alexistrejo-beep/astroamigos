import { useId } from "react";
import { COMPARE_VIEW_OPTIONS } from "../../data/telescopePhotos";
import { useExplanationMode } from "../../hooks/useExplanationMode";
import { useTelescopeComparison } from "../../hooks/useTelescopeComparison";
import ComparisonInsight from "../ComparisonInsight/ComparisonInsight";
import PhotoSlotPicker from "../PhotoSlotPicker/PhotoSlotPicker";
import SplitPhotoComparer from "../SplitPhotoComparer/SplitPhotoComparer";
import TelescopePairPicker from "../TelescopePairPicker/TelescopePairPicker";
import "./ComparisonStudio.css";

/**
 * Estudio de comparación: Hubble, James Webb y Nancy Grace Roman.
 * Elegir cualquier par, cualquier foto de cada uno (o subir / asignar nuevas) y compararlas
 * con divisor animado o lado a lado, con explicación científica o para niños.
 *
 * `mode` / `onModeChange` son opcionales: si la página ya controla el modo, se comparte; si no,
 * el estudio usa su propio estado recordado.
 */
export default function ComparisonStudio({ mode: controlledMode, onModeChange }) {
  const baseId = useId();
  const ownMode = useExplanationMode();
  const mode = controlledMode ?? ownMode.mode;
  const setMode = onModeChange ?? ownMode.setMode;
  const isKids = mode === "kids";

  const studio = useTelescopeComparison();
  const { left, right } = studio;

  return (
    <section className="comparison-studio" aria-labelledby={`${baseId}-title`}>
      <header className="comparison-studio__head">
        <p className="eyebrow">Estudio de comparación</p>
        <h2 id={`${baseId}-title`}>{isKids ? "¿Qué ve cada telescopio?" : "Hubble, James Webb y Roman, frente a frente"}</h2>
        <p className="comparison-studio__intro">
          {isKids
            ? "Elige dos telescopios, mueve la línea o pulsa «Revelar» para ver cómo cambia la misma parte del espacio."
            : "Elige cualquier par de telescopios y sus fotos. Compara con el divisor (arrastrable o animado) o lado a lado. Puedes subir fotos nuevas o asignar una URL: el comparador se actualiza solo."}
        </p>
      </header>

      <TelescopePairPicker
        telescopes={studio.telescopes}
        leftId={left.telescope?.id}
        rightId={right.telescope?.id}
        onPair={studio.choosePair}
        onTelescope={studio.setTelescope}
        onSwap={studio.swap}
        isKids={isKids}
      />

      {studio.sharedTargets.length > 0 && (
        <div className="comparison-studio__targets" role="group" aria-label="Objetos que fotografiaron los dos telescopios">
          <span>{isKids ? "Mismo lugar del espacio:" : "Objetos en común:"}</span>
          {studio.sharedTargets.map((target) => {
            const active = studio.target?.id === target.id;
            return (
              <button key={target.id} type="button" aria-pressed={active} className={active ? "is-active" : ""} onClick={() => studio.chooseTarget(target.id)}>
                {target.name}
              </button>
            );
          })}
        </div>
      )}

      <div className="comparison-studio__toolbar">
        <div className="comparison-studio__views" role="group" aria-label="Tipo de vista">
          {COMPARE_VIEW_OPTIONS.map((option) => (
            <button key={option.id} type="button" aria-pressed={studio.view === option.id} className={studio.view === option.id ? "is-active" : ""} onClick={() => studio.setView(option.id)}>
              <span aria-hidden="true">{option.icon}</span> {option.label}
            </button>
          ))}
        </div>
        <span className="comparison-studio__sync tabular-nums" title="Dónde se guardan las fotos subidas">
          {studio.syncMode === "firebase" ? "☁ Fotos compartidas (Firebase)" : "💾 Fotos guardadas en este navegador"}
          {studio.uploadedCount > 0 && ` · ${studio.uploadedCount} subida${studio.uploadedCount === 1 ? "" : "s"}`}
        </span>
      </div>

      {studio.storeStatus?.error && (
        <p className="ui-state ui-state--error comparison-studio__error" role="alert">
          {studio.storeStatus.error} <button type="button" onClick={studio.clearStoreError}>Cerrar</button>
        </p>
      )}

      <SplitPhotoComparer left={left} right={right} view={studio.view} isKids={isKids} sameFrame={studio.sameFrame} />

      <div className="comparison-studio__slots">
        <PhotoSlotPicker
          slot={left}
          letter="A"
          isKids={isKids}
          fresh={studio.freshSide === "left"}
          onSelect={(photoId) => studio.setPhoto("left", photoId)}
          onUpload={(file) => studio.uploadPhoto("left", file)}
          onAssignUrl={(url) => studio.assignUrl("left", url)}
        />
        <PhotoSlotPicker
          slot={right}
          letter="B"
          isKids={isKids}
          fresh={studio.freshSide === "right"}
          onSelect={(photoId) => studio.setPhoto("right", photoId)}
          onUpload={(file) => studio.uploadPhoto("right", file)}
          onAssignUrl={(url) => studio.assignUrl("right", url)}
        />
      </div>

      <ComparisonInsight
        left={left}
        right={right}
        explanation={studio.explanation}
        target={studio.target}
        sameFrame={studio.sameFrame}
        mode={mode}
        onModeChange={setMode}
        isKids={isKids}
      />
    </section>
  );
}
