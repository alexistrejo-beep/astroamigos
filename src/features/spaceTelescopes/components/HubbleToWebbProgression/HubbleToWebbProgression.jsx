import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { hubbleWebbProgression, PROGRESSION_SPEEDS } from "../../data/hubbleWebbProgressionData";
import { useExplanationMode } from "../../hooks/useExplanationMode";
import { useSplitReveal } from "../../hooks/useSplitReveal";
import { validateTelescopeImage } from "../../utils/imageProcessing";
import { alignedStyles, isDisplayableSource, validateOfficialImageUrl } from "../../utils/officialSourceUtils";
import KidsModeToggle from "../KidsModeToggle/KidsModeToggle";
import "./HubbleToWebbProgression.css";

const SIDES = [
  { id: "hubble", name: "Hubble", band: "luz visible", kidsBand: "ve como nuestros ojos" },
  { id: "webb", name: "James Webb", band: "infrarrojo", kidsBand: "ve el calorcito" },
];

/** Una capa de imagen con su propio estado de carga. Nunca rompe la página: los errores se informan hacia arriba. */
function ProgressionLayer({ src, alt, style, cover, onStatus }) {
  const [loaded, setLoaded] = useState({ src: null, state: "loading" });
  const allowed = isDisplayableSource(src);
  // Fuente no permitida → error directo, sin intentar cargarla.
  const state = !allowed ? "error" : loaded.src === src ? loaded.state : "loading";

  useEffect(() => {
    onStatus(state);
  }, [state, onStatus]);

  if (!allowed) return null;
  return (
    <img
      key={src}
      className={`h2w__img${cover ? " h2w__img--cover" : ""}${state === "ready" ? " is-ready" : ""}`}
      src={src}
      alt={alt}
      style={cover ? undefined : style}
      loading="eager"
      decoding="async"
      draggable="false"
      onLoad={() => setLoaded({ src, state: "ready" })}
      onError={() => setLoaded({ src, state: "error" })}
    />
  );
}

/**
 * Comparación y revelación progresiva Hubble → James Webb.
 * Empieza mostrando la captura de Hubble; al deslizar la división o pulsar «Revelar», va partiendo la
 * imagen y descubriendo la vista de James Webb del mismo lugar, alineada píxel a píxel cuando hay datos.
 */
export default function HubbleToWebbProgression({ items = hubbleWebbProgression, mode: controlledMode, onModeChange, initialId }) {
  const baseId = useId();
  const ownMode = useExplanationMode();
  const mode = controlledMode ?? ownMode.mode;
  const setMode = onModeChange ?? ownMode.setMode;
  const isKids = mode === "kids";

  const [itemId, setItemId] = useState(initialId ?? items[0]?.id);
  const item = items.find((entry) => entry.id === itemId) ?? items[0];

  const [speedId, setSpeedId] = useState("normal");
  const duration = PROGRESSION_SPEEDS.find((speed) => speed.id === speedId)?.duration ?? 7000;
  const { position, playing, play, pause, reset, goTo, setPosition } = useSplitReveal({ initial: 0, duration });

  /* Fuentes propias por objeto y lado: { [itemId]: { hubble?: {src, label, blob}, webb?: {...} } } */
  const [custom, setCustom] = useState({});
  const customRef = useRef(custom);
  customRef.current = custom;
  useEffect(() => () => {
    for (const entry of Object.values(customRef.current)) for (const side of Object.values(entry)) if (side?.blob) URL.revokeObjectURL(side.src);
  }, []);

  const sources = useMemo(() => ({
    hubble: custom[item?.id]?.hubble ?? { src: item?.hubble.src, label: "Imagen oficial" },
    webb: custom[item?.id]?.webb ?? { src: item?.webb.src, label: "Imagen oficial" },
  }), [custom, item]);
  const usesCustom = Boolean(custom[item?.id]?.hubble || custom[item?.id]?.webb);
  const layout = usesCustom ? null : alignedStyles(item?.align);
  const ratio = layout?.ratio ?? (item?.align ? item.align.frame[2] / item.align.frame[3] : 16 / 10);

  /* Estados de carga de cada lado. */
  const [status, setStatus] = useState({ hubble: "loading", webb: "loading" });
  const onHubbleStatus = useCallback((value) => setStatus((current) => (current.hubble === value ? current : { ...current, hubble: value })), []);
  const onWebbStatus = useCallback((value) => setStatus((current) => (current.webb === value ? current : { ...current, webb: value })), []);

  const selectItem = (id) => {
    if (id === item?.id) return;
    setItemId(id);
    setMessages({ hubble: null, webb: null }); // los avisos eran del objeto anterior
    setDrafts({ hubble: "", webb: "" });
    reset(); // cada objeto empieza en Hubble
  };

  /* ---------- Arrastre y teclado ---------- */
  const frameRef = useRef(null);
  const draggingRef = useRef(false);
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
    else if (event.key === "Home") reset();
    else if (event.key === "End") goTo(100);
    else if (event.key === " " || event.key === "Enter") (playing ? pause : play)();
    else return;
    event.preventDefault();
  };

  /* ---------- Probar fuentes propias ---------- */
  const [drafts, setDrafts] = useState({ hubble: "", webb: "" });
  const [messages, setMessages] = useState({ hubble: null, webb: null });

  const replaceSource = (side, next) => {
    setCustom((current) => {
      const previous = current[item.id]?.[side];
      if (previous?.blob) URL.revokeObjectURL(previous.src);
      const entry = { ...current[item.id] };
      if (next) entry[side] = next;
      else delete entry[side];
      return { ...current, [item.id]: entry };
    });
    reset();
  };

  const tryUrl = (side) => (event) => {
    event.preventDefault();
    const result = validateOfficialImageUrl(drafts[side]);
    if (!result.ok) {
      setMessages((current) => ({ ...current, [side]: { type: "error", text: result.error } }));
      return;
    }
    replaceSource(side, { src: result.url, label: new URL(result.url).hostname });
    setDrafts((current) => ({ ...current, [side]: "" }));
    setMessages((current) => ({ ...current, [side]: { type: "ok", text: "Probando la imagen…" } }));
  };

  const tryFile = (side) => (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = validateTelescopeImage(file);
    if (problem) {
      setMessages((current) => ({ ...current, [side]: { type: "error", text: problem } }));
      return;
    }
    replaceSource(side, { src: URL.createObjectURL(file), label: `${file.name} (solo en esta sesión)`, blob: true });
    setMessages((current) => ({ ...current, [side]: { type: "ok", text: "Archivo cargado en esta sesión. No se sube a ningún sitio." } }));
  };

  const restore = (side) => {
    replaceSource(side, null);
    setMessages((current) => ({ ...current, [side]: { type: "ok", text: "Se restauró la imagen oficial." } }));
  };

  /* Mensaje de resultado al terminar de cargar una fuente propia. */
  useEffect(() => {
    for (const side of ["hubble", "webb"]) {
      if (!custom[item?.id]?.[side]) continue;
      if (status[side] === "error") setMessages((current) => ({ ...current, [side]: { type: "error", text: "No se pudo cargar esa imagen. Revisa la dirección o prueba otra." } }));
      if (status[side] === "ready") setMessages((current) => (current[side]?.text === "Probando la imagen…" ? { ...current, [side]: { type: "ok", text: "¡Imagen cargada!" } } : current));
    }
  }, [status, custom, item]);

  if (!item) return null;

  const rounded = Math.round(position);
  const copy = isKids ? item.kids : item.science;
  const webbLoading = status.webb === "loading";
  const anyError = status.hubble === "error" || status.webb === "error";
  const shownReveals = copy.reveals.filter((reveal) => rounded >= reveal.at).length;

  const statusText = (side) => {
    const value = status[side];
    const name = side === "hubble" ? "Hubble" : "James Webb";
    if (value === "ready") return `${name}: captura lista`;
    if (value === "error") return `${name}: no se pudo cargar`;
    return `Cargando captura ${name}…`;
  };

  return (
    <section className={`h2w${isKids ? " is-kids" : ""}`} style={{ "--accent": item.accent, "--pos": `${position}%` }} aria-labelledby={`${baseId}-title`}>
      <header className="h2w__head">
        <div>
          <p className="eyebrow">{isKids ? "De Hubble a Webb" : "Progresión Hubble → James Webb"}</p>
          <h2 id={`${baseId}-title`}>{isKids ? "¿Cómo se ve mejor el espacio?" : "De la vista clásica a la vista infrarroja"}</h2>
          <p className="h2w__intro">
            {isKids
              ? "Empezamos con la foto de Hubble. Mueve la línea o pulsa «Revelar» y mira cómo aparece la foto de James Webb del mismo lugar."
              : "La vista arranca con la captura de Hubble. Desliza la división o pulsa «Revelar» para ir descubriendo, sobre el mismo encuadre, la imagen de James Webb: más profundidad, más detalle y lo que el polvo escondía."}
          </p>
        </div>
        <KidsModeToggle mode={mode} onChange={setMode} compact label="Tipo de explicación de la progresión" />
      </header>

      <div className="h2w__picker" role="group" aria-label="Elegir objeto astronómico">
        {items.map((entry) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={entry.id === item.id}
            className={entry.id === item.id ? "is-active" : ""}
            style={{ "--chip": entry.accent }}
            onClick={() => selectItem(entry.id)}
          >
            <span className="h2w__chip-thumb" aria-hidden="true">
              <img src={entry.hubble.src} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} />
            </span>
            <span>
              <strong>{entry.title}</strong>
              <small>{entry.hubble.year} → {entry.webb.year}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="h2w__meta">
        <strong>{item.title}</strong> <span>{item.target}</span>
      </div>

      {/* Línea de tiempo: de Hubble (año) a Webb (año) */}
      <div className="h2w__timeline" aria-hidden="true">
        <span className="h2w__timeline-end">Hubble · {item.hubble.year}</span>
        <span className="h2w__timeline-track"><span className="h2w__timeline-fill" /></span>
        <span className="h2w__timeline-end h2w__timeline-end--webb">James Webb · {item.webb.year}</span>
      </div>

      <div
        ref={frameRef}
        className={`h2w__frame${playing ? " is-playing" : ""}${webbLoading ? " is-webb-loading" : ""}`}
        style={{ "--ratio": ratio }}
        role="slider"
        tabIndex={0}
        aria-label={`Revelar la imagen de James Webb sobre la de Hubble: ${item.title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        aria-valuetext={`${rounded}% revelado con James Webb`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={onKeyDown}
      >
        <div className="h2w__layer h2w__layer--hubble">
          <ProgressionLayer src={sources.hubble.src} alt={`${item.title} por Hubble`} style={layout?.hubble} cover={!layout} onStatus={onHubbleStatus} />
        </div>
        <div className="h2w__layer h2w__layer--webb">
          <ProgressionLayer src={sources.webb.src} alt={`${item.title} por James Webb`} style={layout?.webb} cover={!layout} onStatus={onWebbStatus} />
          {webbLoading && rounded > 0 && <div className="h2w__loading h2w__loading--webb" aria-hidden="true" />}
        </div>

        {status.hubble === "loading" && (
          <div className="h2w__loading h2w__loading--hubble" role="status">
            <span className="h2w__spinner" aria-hidden="true" />
            Cargando captura Hubble…
          </div>
        )}

        <span className="h2w__tag h2w__tag--webb" style={{ opacity: rounded > 14 ? 1 : 0 }}>
          James Webb · {isKids ? SIDES[1].kidsBand : SIDES[1].band}
        </span>
        <span className="h2w__tag h2w__tag--hubble" style={{ opacity: rounded < 86 ? 1 : 0 }}>
          Hubble · {isKids ? SIDES[0].kidsBand : SIDES[0].band}
        </span>

        <div className="h2w__rail" aria-hidden="true">
          <span className="h2w__line" />
          <span className="h2w__knob">⇆</span>
        </div>
        {webbLoading && rounded > 0 && (
          <div className="h2w__rail h2w__rail--badge">
            <span className={`h2w__badge${rounded > 60 ? " is-left" : ""}`} role="status">
              <span className="h2w__spinner" aria-hidden="true" /> Cargando captura James Webb…
            </span>
          </div>
        )}
      </div>

      {anyError && (
        <div className="h2w__error ui-state ui-state--error" role="alert">
          {status.hubble === "error" && <p>No se pudo cargar la captura de Hubble. {!custom[item.id]?.hubble && <a href={item.hubble.pageUrl} target="_blank" rel="noopener noreferrer">Ver en la fuente oficial ↗</a>}</p>}
          {status.webb === "error" && <p>No se pudo cargar la captura de James Webb. {!custom[item.id]?.webb && <a href={item.webb.pageUrl} target="_blank" rel="noopener noreferrer">Ver en la fuente oficial ↗</a>}</p>}
          <p className="h2w__error-hint">El resto de la página sigue funcionando. Revisa tu conexión o elige otro objeto.</p>
        </div>
      )}

      <p className="h2w__status tabular-nums" aria-live="polite">
        <span className={`is-${status.hubble}`}>{statusText("hubble")}</span>
        <span className={`is-${status.webb}`}>{statusText("webb")}</span>
        {layout ? <span className="is-aligned">Encuadres alineados</span> : <span>Recorte centrado (fuente propia)</span>}
      </p>

      <div className="h2w__controls">
        <div className="h2w__buttons">
          {playing ? (
            <button type="button" className="is-primary" onClick={pause}>❚❚ Pausar</button>
          ) : (
            <button type="button" className="is-primary" onClick={play}>
              ▶ {rounded >= 100 ? "Repetir de Hubble a James Webb" : rounded > 0 ? "Continuar revelado" : "Revelar de Hubble a James Webb"}
            </button>
          )}
          <button type="button" onClick={reset} aria-pressed={rounded === 0}>↺ Reiniciar (ver Hubble)</button>
          <button type="button" onClick={() => goTo(100)} aria-pressed={rounded === 100}>◼ Ver completo (James Webb)</button>
        </div>

        <div className="h2w__range">
          <label htmlFor={`${baseId}-range`}>{isKids ? "Mueve la línea" : "Revelado"}</label>
          <input
            id={`${baseId}-range`}
            type="range"
            min="0"
            max="100"
            step="1"
            value={rounded}
            aria-valuetext={`${rounded}% revelado con James Webb`}
            onChange={(event) => setPosition(event.target.value)}
          />
          <output htmlFor={`${baseId}-range`} className="tabular-nums">{rounded}%</output>
        </div>

        <div className="h2w__speed" role="group" aria-label="Velocidad del revelado">
          <span>Velocidad</span>
          {PROGRESSION_SPEEDS.map((speed) => (
            <button key={speed.id} type="button" aria-pressed={speed.id === speedId} className={speed.id === speedId ? "is-active" : ""} onClick={() => { pause(); setSpeedId(speed.id); }}>
              {speed.label}
            </button>
          ))}
        </div>
      </div>

      {item.edgeNote && layout && <p className="h2w__note">{item.edgeNote}</p>}

      <div className="h2w__explain">
        <article className="h2w__summary">
          <h3>{isKids ? "🧸 Para entenderlo" : "Qué estamos viendo"}</h3>
          <p>{copy.summary}</p>
          <h3>{isKids ? "🌟 ¿Para qué sirve?" : "Qué gana la ciencia"}</h3>
          <p>{copy.benefit}</p>
        </article>
        <article className="h2w__reveals">
          <h3>
            {isKids ? "👀 Lo que va apareciendo" : "Qué mejora al pasar a James Webb"}
            <small className="tabular-nums">{shownReveals}/{copy.reveals.length}</small>
          </h3>
          <ol>
            {copy.reveals.map((reveal) => {
              const on = rounded >= reveal.at;
              return (
                <li key={reveal.at} className={on ? "is-on" : ""}>
                  <button type="button" onClick={() => goTo(reveal.at)} aria-label={`Llevar la división al ${reveal.at}%: ${reveal.text}`}>
                    <span className="tabular-nums">{reveal.at}%</span>
                  </button>
                  <p>{reveal.text}</p>
                </li>
              );
            })}
          </ol>
        </article>
      </div>

      <details className="h2w__sources">
        <summary>{isKids ? "Probar otras fotos" : "Probar otras imágenes (URL oficial o archivo)"}</summary>
        <p className="h2w__sources-intro">
          Solo se aceptan direcciones https:// de sitios oficiales (NASA, ESA, STScI, ESA/Hubble, ESA/Webb) o archivos que cargues en esta sesión, que no se suben a ningún sitio. Con fuentes propias el visor usa un recorte centrado.
        </p>
        <div className="h2w__sources-grid">
          {SIDES.map((side) => {
            const current = sources[side.id];
            const isCustom = Boolean(custom[item.id]?.[side.id]);
            const message = messages[side.id];
            return (
              <form key={side.id} className={`h2w__source h2w__source--${side.id}`} onSubmit={tryUrl(side.id)}>
                <strong>Lado {side.name}</strong>
                <span className="h2w__source-current">Ahora: {isCustom ? current.label : "imagen oficial"}</span>
                <label htmlFor={`${baseId}-${side.id}-url`}>URL de imagen oficial</label>
                <div className="h2w__source-row">
                  <input
                    id={`${baseId}-${side.id}-url`}
                    type="url"
                    inputMode="url"
                    placeholder="https://cdn.esawebb.org/archives/images/screen/….jpg"
                    value={drafts[side.id]}
                    onChange={(event) => setDrafts((currentDrafts) => ({ ...currentDrafts, [side.id]: event.target.value }))}
                  />
                  <button type="submit">Probar</button>
                </div>
                <div className="h2w__source-row">
                  <label className="h2w__file">
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={tryFile(side.id)} />
                    <span>📁 Cargar archivo</span>
                  </label>
                  {isCustom && <button type="button" className="h2w__restore" onClick={() => restore(side.id)}>Restaurar oficial</button>}
                </div>
                {message && <p className={`h2w__source-msg is-${message.type}`} role={message.type === "error" ? "alert" : "status"}>{message.text}</p>}
              </form>
            );
          })}
        </div>
      </details>

      <p className="h2w__credit">
        Hubble: {item.hubble.credit} · {item.hubble.license} · <a href={item.hubble.pageUrl} target="_blank" rel="noopener noreferrer">fuente ↗</a>
        <br />
        James Webb: {item.webb.credit} · {item.webb.license} · <a href={item.webb.pageUrl} target="_blank" rel="noopener noreferrer">fuente ↗</a>
      </p>
    </section>
  );
}
