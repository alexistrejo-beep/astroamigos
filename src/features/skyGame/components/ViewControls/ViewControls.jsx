import "./ViewControls.css";

/** Controles en pantalla: mover la vista, zoom, constelaciones e identificar. */
export default function ViewControls({ onRotate, onZoom, onIdentify, showLines, onToggleLines, lockedOn }) {
  return (
    <div className="view-controls">
      <div className="view-controls__pad" role="group" aria-label="Mover la vista">
        <button type="button" className="vc-up" onClick={() => onRotate(0, 1)} aria-label="Mirar más arriba">▲</button>
        <button type="button" className="vc-left" onClick={() => onRotate(-1, 0)} aria-label="Girar a la izquierda">◀</button>
        <button type="button" className="vc-right" onClick={() => onRotate(1, 0)} aria-label="Girar a la derecha">▶</button>
        <button type="button" className="vc-down" onClick={() => onRotate(0, -1)} aria-label="Mirar más abajo">▼</button>
      </div>
      <div className="view-controls__stack">
        <button type="button" onClick={() => onZoom(0.85)} aria-label="Acercar">＋</button>
        <button type="button" onClick={() => onZoom(1.18)} aria-label="Alejar">－</button>
        <button type="button" className={showLines ? "is-on" : ""} onClick={onToggleLines} aria-pressed={showLines} title="Líneas de constelación (Orión)">✶</button>
      </div>
      <button type="button" className={`view-controls__identify ${lockedOn ? "is-ready" : ""}`} onClick={onIdentify}>
        <span>Identificar</span>
        <kbd className="mono">ESPACIO</kbd>
      </button>
    </div>
  );
}
