import { useState } from "react";
import { formatInZone } from "../../utils/skyTimeEngine";
import { formatAngle, formatMag } from "../../utils/skyCoordinates";
import "./MarkedObjectsList.css";

/** Bitácora de objetos marcados / fijados. */
export default function MarkedObjectsList({ marks, status, error, notice, onFocus, onRemove, onClear, onNote, availableKeys }) {
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");

  const saveNote = (key) => { onNote?.(key, draft); setEditing(null); };

  return (
    <section className="sky-marks" aria-label="Objetos marcados">
      <header>
        <div><p className="eyebrow">Bitácora</p><h3>Objetos marcados <span className="tabular-nums">({marks?.length ?? 0})</span></h3></div>
        {marks?.length > 0 && (
          <button type="button" onClick={() => { if (window.confirm("¿Borrar todas las marcas de la bitácora?")) onClear?.(); }}>Borrar todo</button>
        )}
      </header>
      {status === "loading" && <p className="ui-state ui-state--loading">Cargando marcas…</p>}
      {status === "error" && <p className="ui-state ui-state--error" role="alert">{error}</p>}
      {notice && <p className="ui-state ui-state--empty">{notice}</p>}
      {status !== "loading" && !marks?.length && <p className="ui-state ui-state--empty">Todavía no marcaste objetos. Seleccioná uno en el cielo y tocá “☆ Marcar”, o apuntá la mira y presioná Enter.</p>}
      {marks?.length > 0 && (
        <ol>
          {marks.map((item) => {
            const time = formatInZone(item.markedAt, item.timeZone);
            const available = availableKeys?.has(item.key);
            return (
              <li key={item.key}>
                <span className="sky-marks__flag" aria-hidden="true">⚑</span>
                <div className="sky-marks__body">
                  <strong>{item.code && <span className="tabular-nums">{item.code} · </span>}{item.name}</strong>
                  <small className="tabular-nums">
                    <time dateTime={item.markedAt}>{time.local}</time> · {item.locationName || "ubicación sin nombre"}
                  </small>
                  <small className="tabular-nums">Az {formatAngle(item.az)} {item.compass ?? ""} · Alt {formatAngle(item.alt)} · mag {formatMag(item.mag)}</small>
                  {editing === item.key ? (
                    <form className="sky-marks__note-form" onSubmit={(event) => { event.preventDefault(); saveNote(item.key); }}>
                      <input autoFocus maxLength={280} value={draft} onChange={(event) => setDraft(event.target.value)} aria-label={`Nota para ${item.name}`} />
                      <button type="submit">Guardar</button>
                    </form>
                  ) : item.note ? <p>{item.note}</p> : null}
                </div>
                <div className="sky-marks__actions">
                  <button type="button" disabled={!available} title={available ? "Centrar en la bóveda" : "No está en el cielo cargado"} onClick={() => onFocus?.(item.key)}>Enfocar</button>
                  <button type="button" onClick={() => { setEditing(item.key); setDraft(item.note ?? ""); }}>Nota</button>
                  <button type="button" onClick={() => onRemove?.(item.key)} aria-label={`Quitar marca de ${item.name}`}>Quitar</button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
