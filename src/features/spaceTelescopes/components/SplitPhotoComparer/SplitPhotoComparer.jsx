import { useEffect, useId, useRef, useState } from "react";
import { COMPARE_VIEWS } from "../../data/telescopePhotos";
import { SPLIT_PRESETS, SWEEP_SPEEDS } from "../../data/telescopeCaptures";
import { useSplitReveal } from "../../hooks/useSplitReveal";
import { frameRatioFor } from "../../utils/comparisonUtils";
import "./SplitPhotoComparer.css";

/** Imagen de un lado, con estado de carga y error propios. */
function ComparerImage({ photo, eager = false }) {
  // El estado se guarda junto al src: al cambiar de foto vuelve a "loading" sin carreras con onLoad.
  const [loaded, setLoaded] = useState({ src: null, state: "loading" });
  if (!photo) return <div className="photo-comparer__empty">Sin foto</div>;
  const state = loaded.src === photo.src ? loaded.state : "loading";
  const setState = (value) => setLoaded({ src: photo.src, state: value });
  return (
    <>
      <img
        key={photo.src}
        className={`photo-comparer__img${state === "ready" ? " is-ready" : ""}`}
        src={photo.src}
        alt={photo.title}
        style={{ objectPosition: photo.focus ?? "50% 50%" }}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable="false"
        onLoad={() => setState("ready")}
        onError={() => setState("error")}
      />
      {state === "loading" && <span className="photo-comparer__spinner" role="status" aria-label="Cargando foto" />}
      {state === "error" && (
        <div className="photo-comparer__error" role="alert">
          <span aria-hidden="true">🔭</span>
          <p>No se pudo cargar «{photo.title}».</p>
          {photo.sourceUrl && <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">Ver original ↗</a>}
        </div>
      )}
    </>
  );
}

/**
 * Comparador de dos fotos de telescopios distintos.
 * - Vista "split": la foto A se revela sobre la B con una división arrastrable,
 *   control deslizante y recorrido animado (reproducir / pausar) a lo largo de todo el ancho.
 * - Vista "side": las dos fotos lado a lado.
 */
export default function SplitPhotoComparer({ left, right, view = COMPARE_VIEWS.SPLIT, isKids = false, sameFrame = false }) {
  const baseId = useId();
  const frameRef = useRef(null);
  const draggingRef = useRef(false);
  const [speedId, setSpeedId] = useState("normal");
  const duration = SWEEP_SPEEDS.find((speed) => speed.id === speedId)?.duration ?? 6000;
  const { position, playing, play, pause, reset, goTo, setPosition } = useSplitReveal({ initial: 50, duration });

  const leftPhoto = left?.photo;
  const rightPhoto = right?.photo;
  const accentA = left?.telescope?.accent ?? "#78aaff";
  const accentB = right?.telescope?.accent ?? "#78aaff";

  /* Al cambiar alguna foto, volver al centro para que se vean las dos. */
  useEffect(() => {
    goTo(50);
  }, [leftPhoto?.id, rightPhoto?.id, goTo]);

  const labelFor = (side) => {
    const telescope = side?.telescope;
    if (!telescope) return "";
    return `${telescope.name} · ${isKids ? telescope.kidsBand : telescope.band}`;
  };

  if (view === COMPARE_VIEWS.SIDE) {
    return (
      <div className="photo-comparer photo-comparer--side">
        {[left, right].map((side) => (
          <figure key={side.side} className="photo-comparer__panel" style={{ "--tone": side.telescope?.accent }}>
            <div className="photo-comparer__panel-frame" style={{ "--ratio": frameRatioFor(side.photo, null) }}>
              <ComparerImage photo={side.photo} eager />
              <span className="photo-comparer__tag">{labelFor(side)}</span>
            </div>
            <figcaption>
              <strong>{side.photo?.title}</strong>
              <span className="tabular-nums">{[side.photo?.year, side.photo?.instrument].filter(Boolean).join(" · ")}</span>
              {side.photo?.simulated && <em>Simulación</em>}
            </figcaption>
          </figure>
        ))}
      </div>
    );
  }

  /* ---------- Vista con división ---------- */
  const positionFromEvent = (event) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect?.width) return position;
    return ((event.clientX - rect.left) / rect.width) * 100;
  };
  const onPointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setPosition(positionFromEvent(event));
  };
  const onPointerMove = (event) => {
    if (draggingRef.current) setPosition(positionFromEvent(event));
  };
  const endDrag = () => {
    draggingRef.current = false;
  };
  const onKeyDown = (event) => {
    const step = event.shiftKey ? 10 : 2;
    if (event.key === "ArrowLeft") setPosition(position - step);
    else if (event.key === "ArrowRight") setPosition(position + step);
    else if (event.key === "Home") setPosition(0);
    else if (event.key === "End") setPosition(100);
    else if (event.key === " ") (playing ? pause : play)();
    else return;
    event.preventDefault();
  };

  const rounded = Math.round(position);

  return (
    <div className="photo-comparer" style={{ "--accent": accentA, "--accent-b": accentB }}>
      <div
        ref={frameRef}
        className={`photo-comparer__frame${playing ? " is-playing" : ""}`}
        style={{ "--ratio": frameRatioFor(leftPhoto, rightPhoto), "--pos": `${position}%` }}
        role="slider"
        tabIndex={0}
        aria-label={`División entre ${left?.telescope?.name} y ${right?.telescope?.name}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        aria-valuetext={`${rounded}% de ${left?.telescope?.name} visible`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={onKeyDown}
      >
        <div className="photo-comparer__layer">
          <ComparerImage photo={rightPhoto} eager />
        </div>
        <div className="photo-comparer__layer photo-comparer__layer--reveal">
          <ComparerImage photo={leftPhoto} eager />
        </div>

        <span className="photo-comparer__tag photo-comparer__tag--a" style={{ opacity: rounded > 12 ? 1 : 0 }}>{labelFor(left)}</span>
        <span className="photo-comparer__tag photo-comparer__tag--b" style={{ opacity: rounded < 88 ? 1 : 0 }}>{labelFor(right)}</span>
        {!sameFrame && (
          <span className="photo-comparer__hint">{isKids ? "Son dos fotos distintas: el encuadre no coincide" : "Encuadres distintos: compara color, detalle y profundidad, no la posición exacta"}</span>
        )}

        <div className="photo-comparer__rail" aria-hidden="true">
          <span className="photo-comparer__line" />
          <span className="photo-comparer__knob">⇆</span>
        </div>
      </div>

      <div className="photo-comparer__controls">
        <div className="photo-comparer__buttons">
          {playing ? (
            <button type="button" className="is-primary" onClick={pause}>❚❚ Pausar</button>
          ) : (
            <button type="button" className="is-primary" onClick={play}>
              ▶ {rounded >= 100 ? "Repetir recorrido" : isKids ? `Revelar ${left?.telescope?.name}` : "Reproducir recorrido"}
            </button>
          )}
          <button type="button" onClick={reset}>↺ Reiniciar</button>
          <span className="photo-comparer__presets" role="group" aria-label="Llevar la división a">
            {SPLIT_PRESETS.map((value) => (
              <button key={value} type="button" aria-pressed={rounded === value} className={rounded === value ? "is-active" : ""} onClick={() => goTo(value)}>
                {value}%
              </button>
            ))}
          </span>
        </div>

        <div className="photo-comparer__range">
          <label htmlFor={`${baseId}-range`}>{isKids ? "Mueve la línea" : "División"}</label>
          <input
            id={`${baseId}-range`}
            type="range"
            min="0"
            max="100"
            step="1"
            value={rounded}
            aria-valuetext={`${rounded}% de ${left?.telescope?.name} visible`}
            onChange={(event) => setPosition(event.target.value)}
          />
          <output htmlFor={`${baseId}-range`} className="tabular-nums">{rounded}%</output>
        </div>

        <div className="photo-comparer__speed" role="group" aria-label="Velocidad del recorrido">
          <span>Velocidad</span>
          {SWEEP_SPEEDS.map((speed) => (
            <button
              key={speed.id}
              type="button"
              aria-pressed={speed.id === speedId}
              className={speed.id === speedId ? "is-active" : ""}
              onClick={() => {
                pause();
                setSpeedId(speed.id);
              }}
            >
              {speed.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
