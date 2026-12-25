import { useId, useState } from "react";
import "./SkyControls.css";

const DIRECTIONS = [
  { label: "N", az: 0, alt: 30 }, { label: "E", az: 90, alt: 30 }, { label: "S", az: 180, alt: 30 },
  { label: "O", az: 270, alt: 30 }, { label: "Cénit", az: null, alt: 90 },
];

const TOGGLES = [
  { id: "lines", label: "Constelaciones" },
  { id: "labels", label: "Nombres" },
  { id: "grid", label: "Grilla Az/Alt" },
  { id: "below", label: "Bajo el horizonte" },
];

/** Barra de control: hora activa, zoom, orientación rápida, capas y búsqueda. */
export default function SkyControls({ skyTime, view, onZoom, onLookAt, onReset, options, onOption, objects, onSearch }) {
  const [query, setQuery] = useState("");
  const [searchError, setSearchError] = useState("");
  const listId = useId();

  const submitSearch = (event) => {
    event.preventDefault();
    const text = query.trim().toLowerCase();
    if (!text) return;
    const found = objects?.find((item) => item.name?.toLowerCase() === text || item.code?.toLowerCase() === text)
      ?? objects?.find((item) => item.name?.toLowerCase().includes(text) || item.code?.toLowerCase().includes(text));
    if (!found) { setSearchError(`No encontré “${query.trim()}” en el cielo cargado.`); return; }
    setSearchError("");
    onSearch?.(found.key);
  };

  return (
    <div className="sky-controls">
      <fieldset className="sky-controls__time">
        <legend>Fecha y hora del cielo</legend>
        <input
          type="datetime-local"
          className="tabular-nums"
          value={skyTime.wallTime}
          onChange={(event) => skyTime.setFromWallTime(event.target.value)}
          aria-label="Fecha y hora local de la ubicación"
        />
        <div className="sky-controls__row">
          <button type="button" onClick={() => skyTime.shiftMinutes(-60)} title="Una hora antes">−1 h</button>
          <button type="button" onClick={() => skyTime.shiftMinutes(60)} title="Una hora después">+1 h</button>
          <button type="button" onClick={() => skyTime.shiftMinutes(-1440)} title="Un día antes">−1 d</button>
          <button type="button" onClick={() => skyTime.shiftMinutes(1440)} title="Un día después">+1 d</button>
          <button type="button" className={skyTime.isLive ? "active" : ""} aria-pressed={skyTime.isLive} onClick={skyTime.goLive}>
            {skyTime.isLive ? "● En vivo" : "Volver a ahora"}
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend>Mirar hacia</legend>
        <div className="sky-controls__row">
          {DIRECTIONS.map((item) => (
            <button type="button" key={item.label} onClick={() => onLookAt?.(item.az ?? view.az, item.alt)}>{item.label}</button>
          ))}
        </div>
        <div className="sky-controls__row">
          <button type="button" onClick={() => onZoom?.(0.75)} aria-label="Acercar">＋ Zoom</button>
          <button type="button" onClick={() => onZoom?.(1.33)} aria-label="Alejar">－ Zoom</button>
          <button type="button" onClick={onReset}>Vista inicial</button>
        </div>
      </fieldset>

      <fieldset>
        <legend>Capas</legend>
        <div className="sky-controls__row">
          {TOGGLES.map((item) => (
            <label key={item.id} className="sky-controls__toggle">
              <input type="checkbox" checked={Boolean(options?.[item.id])} onChange={(event) => onOption?.(item.id, event.target.checked)} />
              {item.label}
            </label>
          ))}
        </div>
      </fieldset>

      <form className="sky-controls__search" onSubmit={submitSearch} role="search">
        <label htmlFor={`${listId}-input`}>Buscar en el cielo</label>
        <div className="sky-controls__row">
          <input id={`${listId}-input`} list={listId} value={query} placeholder="Sirio, Júpiter, M42, AA-01…" onChange={(event) => setQuery(event.target.value)} />
          <button type="submit">Ir</button>
        </div>
        <datalist id={listId}>
          {(objects ?? []).map((item) => <option key={item.key} value={item.code ? `${item.code}` : item.name}>{item.code ? item.name : undefined}</option>)}
        </datalist>
        {searchError && <p role="alert">{searchError}</p>}
      </form>
    </div>
  );
}
