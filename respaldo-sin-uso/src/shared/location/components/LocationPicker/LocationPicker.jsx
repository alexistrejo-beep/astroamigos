import { CITIES } from "../../data/cities";
import "./LocationPicker.css";

const fmtCoord = (v, pos, neg) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

/** Selector de ubicación reutilizable (geolocalización o ciudad) con zona horaria visible. */
export default function LocationPicker({ location, status, error, onLocate, onChooseCity, onReset, note }) {
  return (
    <section className="location-picker" aria-label="Ubicación del observador">
      <div className="location-picker__current">
        <span className="location-picker__icon" aria-hidden="true">⌖</span>
        <div>
          <strong>{location.name}</strong>
          <span className="mono">
            {location.lat !== null ? `${fmtCoord(location.lat, "N", "S")} · ${fmtCoord(location.lon, "E", "O")} · ` : ""}
            {location.timeZone}
          </span>
        </div>
      </div>

      <div className="location-picker__controls">
        <button type="button" onClick={onLocate} disabled={status === "locating"}>
          {status === "locating" ? "Buscando…" : "Usar mi ubicación"}
        </button>
        <label className="visually-hidden" htmlFor="city-select">Elegir ciudad</label>
        <select id="city-select" value={location.cityId ?? ""} onChange={(e) => e.target.value && onChooseCity(e.target.value)}>
          <option value="">Elegir ciudad…</option>
          {CITIES.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.country})</option>)}
        </select>
        {location.source !== "default" && <button type="button" className="ghost" onClick={onReset}>Quitar</button>}
      </div>

      {error && <p className="location-picker__error" role="alert">{error}</p>}
      <p className="location-picker__note">{note ?? "Tu ubicación se guarda solo en este navegador, redondeada a unos 1 km."}</p>
    </section>
  );
}
