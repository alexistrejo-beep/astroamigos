import { useEffect, useId, useMemo, useRef, useState } from "react";
import { SPLIT_PRESETS, SWEEP_SPEEDS, telescopeCaptures } from "../../data/telescopeCaptures";
import { useSplitReveal } from "../../hooks/useSplitReveal";
import { validateTelescopeImage } from "../../utils/imageProcessing";
import { isSafeImageSrc } from "../../utils/photoUtils";
import { parseAspectRatio } from "../../utils/telescopeUtils";
import ComparisonHalfImage from "../ComparisonHalfImage/ComparisonHalfImage";
import "./SplitTelescopePhotoViewer.css";

const CUSTOM_ID = "custom";

/* Lee el tamaño de una imagen local para respetar su proporción. */
function readAspectRatio(url) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : 16 / 10);
    image.onerror = () => resolve(16 / 10);
    image.src = url;
  });
}

/** Capa "antes" o "después" según el tipo de captura. */
function CaptureLayer({ capture, which, onError }) {
  const { image } = capture;
  if (image.layout === "composite") {
    return <ComparisonHalfImage src={image.src} side={which === "before" ? "left" : "right"} alt={which === "after" ? capture.title : ""} onError={onError} eager />;
  }
  const src = image.layout === "separate" ? (which === "before" ? image.beforeSrc : image.afterSrc) : image.src;
  const monochrome = capture.kind === "reveal" && which === "before";
  return (
    <img
      className={`split-viewer__img${monochrome ? " is-monochrome" : ""}`}
      src={src}
      alt={which === "after" ? capture.title : ""}
      draggable="false"
      onError={onError}
    />
  );
}

/**
 * Visor partido de fotos tomadas con telescopios.
 * Línea divisoria arrastrable (ratón, dedo o teclado) + recorrido animado que revela la foto completa.
 */
export default function SplitTelescopePhotoViewer({ captures = telescopeCaptures, isKids = false, initialCaptureId }) {
  const baseId = useId();
  const frameRef = useRef(null);
  const draggingRef = useRef(false);

  const [speedId, setSpeedId] = useState("normal");
  const duration = SWEEP_SPEEDS.find((speed) => speed.id === speedId)?.duration ?? 6000;
  const { position, playing, play, pause, reset, goTo, setPosition } = useSplitReveal({ initial: 50, duration });

  const [customCapture, setCustomCapture] = useState(null);
  const [customError, setCustomError] = useState("");
  const allCaptures = useMemo(() => (customCapture ? [...captures, customCapture] : captures).filter(Boolean), [captures, customCapture]);
  const [captureId, setCaptureId] = useState(initialCaptureId ?? captures[0]?.id);
  const capture = allCaptures.find((item) => item.id === captureId) ?? allCaptures[0];

  const [failedId, setFailedId] = useState(null);
  const failed = failedId === capture?.id;

  /* Liberar las URLs locales de las fotos cargadas por el usuario. */
  useEffect(() => () => {
    if (customCapture?.image?.objectUrls) customCapture.image.objectUrls.forEach((url) => URL.revokeObjectURL(url));
  }, [customCapture]);

  const selectCapture = (id) => {
    setCaptureId(id);
    setFailedId(null);
    goTo(50);
  };

  /* ---------- Arrastre con ratón o dedo ---------- */
  const positionFromEvent = (event) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect?.width) return position;
    return ((event.clientX - rect.left) / rect.width) * 100;
  };
  const handlePointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setPosition(positionFromEvent(event));
  };
  const handlePointerMove = (event) => {
    if (draggingRef.current) setPosition(positionFromEvent(event));
  };
  const endDrag = () => {
    draggingRef.current = false;
  };

  /* ---------- Cargar fotos propias ---------- */
  const handleCustomFiles = async (event) => {
    const form = event.currentTarget.form;
    const beforeFile = form?.elements.namedItem("before")?.files?.[0] ?? null;
    const afterFile = form?.elements.namedItem("after")?.files?.[0] ?? null;
    if (!beforeFile && !afterFile) return;

    const problem = [beforeFile, afterFile].filter(Boolean).map(validateTelescopeImage).find(Boolean);
    if (problem) {
      setCustomError(problem);
      return;
    }
    setCustomError("");

    const beforeSrc = beforeFile ? URL.createObjectURL(beforeFile) : null;
    const afterSrc = afterFile ? URL.createObjectURL(afterFile) : null;
    const main = afterSrc ?? beforeSrc;
    const aspectRatio = await readAspectRatio(main);
    const isPair = Boolean(beforeSrc && afterSrc);

    setCustomCapture({
      id: CUSTOM_ID,
      kind: isPair ? "pair" : "reveal",
      title: isPair ? "Tus dos vistas" : "Tu foto",
      target: isPair ? `${beforeFile.name} ↔ ${afterFile.name}` : (afterFile ?? beforeFile).name,
      category: "Cargada por ti",
      accent: "#7fd4a8",
      image: isPair
        ? { layout: "separate", beforeSrc, afterSrc, aspectRatio, credit: "Tus fotos (solo se ven en este navegador)", objectUrls: [beforeSrc, afterSrc] }
        : { layout: "single", src: main, aspectRatio, credit: "Tu foto (solo se ve en este navegador)", objectUrls: [main] },
      before: isPair ? { label: "Vista A", kidsLabel: "Foto 1" } : { label: "Vista monocroma (simulada)", kidsLabel: "Sin colores" },
      after: isPair ? { label: "Vista B", kidsLabel: "Foto 2" } : { label: "Tu foto en color", kidsLabel: "¡Con colores!" },
      description: {
        science: isPair ? "Compara dos vistas de la misma captura (por ejemplo, dos filtros o dos procesados). Para que coincidan, conviene que tengan el mismo encuadre." : "Revela tu foto completa desde una vista monocroma simulada.",
        kids: isPair ? "¡Mira en qué se parecen y en qué no tus dos fotos!" : "¡Mira cómo aparecen los colores de tu foto!",
      },
    });
    setCaptureId(CUSTOM_ID);
    setFailedId(null);
    reset();
  };

  if (!capture) return null;

  const ratio = parseAspectRatio(capture.image?.aspectRatio, 16 / 10);
  const safeImage = capture.image.layout === "separate"
    ? [capture.image.beforeSrc, capture.image.afterSrc].every((src) => src?.startsWith("blob:"))
    : isSafeImageSrc(capture.image.src) || capture.image.src?.startsWith("blob:");
  const beforeLabel = isKids ? capture.before?.kidsLabel ?? capture.before?.label : capture.before?.label;
  const afterLabel = isKids ? capture.after?.kidsLabel ?? capture.after?.label : capture.after?.label;
  const rounded = Math.round(position);

  return (
    <section className="split-viewer" style={{ "--accent": capture.accent ?? "#78aaff" }} aria-labelledby={`${baseId}-title`}>
      <header className="split-viewer__head">
        <div>
          <p className="eyebrow">{isKids ? "Foto mágica" : "Revelador de fotos"}</p>
          <h2 id={`${baseId}-title`}>{isKids ? "¡Descubre la foto escondida!" : "Fotos tomadas con telescopios, partidas en dos"}</h2>
          <p className="split-viewer__intro">
            {isKids
              ? "Arrastra la línea o pulsa «Revelar» para ver cómo aparece la foto completa."
              : "Arrastra la división, usa el control deslizante o pulsa «Revelar» para recorrer la imagen y mostrar la foto completa."}
          </p>
        </div>
      </header>

      <div className="split-viewer__picker" role="group" aria-label="Elegir foto">
        {allCaptures.map((item) => (
          <button key={item.id} type="button" aria-pressed={item.id === capture.id} className={item.id === capture.id ? "is-active" : ""} style={{ "--chip": item.accent }} onClick={() => selectCapture(item.id)}>
            <small>{item.kind === "reveal" ? "Revelar" : "Comparar"}</small>
            <span>{item.title}</span>
          </button>
        ))}
      </div>

      <div className="split-viewer__meta">
        <strong>{capture.title}</strong> <span>{capture.target}</span> <em>{capture.category}</em>
      </div>

      {failed || !safeImage ? (
        <div className="split-viewer__fallback" role="status">
          <span aria-hidden="true">🔭</span>
          <p>No pudimos cargar esta foto. Revisa tu conexión o elige otra.</p>
          {capture.image?.sourceUrl && <a href={capture.image.sourceUrl} target="_blank" rel="noopener noreferrer">Ver la imagen original ↗</a>}
        </div>
      ) : (
        <div
          ref={frameRef}
          className={`split-viewer__frame${playing ? " is-playing" : ""}`}
          style={{ "--ratio": ratio, "--pos": `${position}%` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
        >
          <div className="split-viewer__layer">
            <CaptureLayer capture={capture} which="before" onError={() => setFailedId(capture.id)} />
          </div>
          <div className="split-viewer__layer split-viewer__layer--after">
            <CaptureLayer capture={capture} which="after" onError={() => setFailedId(capture.id)} />
          </div>

          <span className="split-viewer__label split-viewer__label--after" style={{ opacity: rounded > 14 ? 1 : 0 }}>{afterLabel}</span>
          <span className="split-viewer__label split-viewer__label--before" style={{ opacity: rounded < 86 ? 1 : 0 }}>{beforeLabel}</span>

          <div className="split-viewer__rail" aria-hidden="true">
            <span className="split-viewer__line" />
            <span className="split-viewer__knob">⇆</span>
          </div>
        </div>
      )}

      <div className="split-viewer__controls">
        <div className="split-viewer__buttons">
          {playing ? (
            <button type="button" className="is-primary" onClick={pause}>❚❚ Pausar</button>
          ) : (
            <button type="button" className="is-primary" onClick={play}>▶ {rounded >= 100 ? "Repetir recorrido" : isKids ? "Revelar" : "Revelar / Animar recorrido"}</button>
          )}
          <button type="button" onClick={reset}>↺ Reiniciar</button>
          <span className="split-viewer__presets" role="group" aria-label="Llevar la división a">
            {SPLIT_PRESETS.map((value) => (
              <button key={value} type="button" aria-pressed={rounded === value} className={rounded === value ? "is-active" : ""} onClick={() => goTo(value)}>{value}%</button>
            ))}
          </span>
        </div>

        <div className="split-viewer__range">
          <label htmlFor={`${baseId}-range`}>{isKids ? "Mueve la línea" : "Posición de la división"}</label>
          <input
            id={`${baseId}-range`}
            type="range"
            min="0"
            max="100"
            step="1"
            value={rounded}
            aria-valuetext={`${rounded}% revelado`}
            onChange={(event) => setPosition(event.target.value)}
          />
          <output htmlFor={`${baseId}-range`} aria-live="off">{rounded}%</output>
        </div>

        <div className="split-viewer__speed" role="group" aria-label="Velocidad del recorrido">
          <span>Velocidad</span>
          {SWEEP_SPEEDS.map((speed) => (
            <button key={speed.id} type="button" aria-pressed={speed.id === speedId} className={speed.id === speedId ? "is-active" : ""} onClick={() => { pause(); setSpeedId(speed.id); }}>
              {speed.label}
            </button>
          ))}
        </div>
      </div>

      <p className="split-viewer__description">{isKids ? capture.description?.kids : capture.description?.science}</p>

      <form className="split-viewer__upload" onSubmit={(event) => event.preventDefault()}>
        <p><strong>{isKids ? "¿Tienes tus propias fotos?" : "Cargar tus vistas"}</strong> · una sola foto para revelarla, o dos vistas de la misma captura para compararlas. No se suben a ningún sitio.</p>
        <label>Vista A / antes<input type="file" name="before" accept="image/jpeg,image/png,image/webp" onChange={handleCustomFiles} /></label>
        <label>Vista B / después<input type="file" name="after" accept="image/jpeg,image/png,image/webp" onChange={handleCustomFiles} /></label>
        {customError && <span className="split-viewer__error" role="alert">{customError}</span>}
      </form>

      {capture.image?.credit && (
        <p className="split-viewer__credit">
          Imagen: {capture.image.credit}{capture.image.license ? ` · ${capture.image.license}` : ""}
          {capture.image.sourceUrl && <> · <a href={capture.image.sourceUrl} target="_blank" rel="noopener noreferrer">fuente ↗</a></>}
        </p>
      )}
    </section>
  );
}
