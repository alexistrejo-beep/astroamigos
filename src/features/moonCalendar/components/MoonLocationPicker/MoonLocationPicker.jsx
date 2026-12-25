import { useState } from "react";
import { MOON_CITIES } from "../../data/locations";
import "./MoonLocationPicker.css";

export default function MoonLocationPicker({ location, status, error, onLocate, onChooseCity, onReset }) {
  const [cityId, setCityId] = useState(location.cityId ?? "");

  const choose = (event) => {
    const id = event.target.value;
    setCityId(id);
    if (id) onChooseCity(id);
  };

  return (
    <div className="moon-location-picker">
      <div>
        <span className="moon-location-picker__label">Ubicación observador</span>
        <strong>{location.name ?? "Posadas"}</strong>
        <small>{location.lat?.toFixed(2)}, {location.lon?.toFixed(2)} · {location.timeZone}</small>
      </div>
      <div className="moon-location-picker__actions">
        <button type="button" onClick={onLocate} disabled={status === "loading"}>
          {status === "loading" ? "Localizando…" : "Usar mi ubicación"}
        </button>
        <select value={cityId} onChange={choose} aria-label="Elegir ciudad">
          <option value="">Elegir ciudad…</option>
          {MOON_CITIES.map((city) => (
            <option value={city.id} key={city.id}>{city.name}, {city.country}</option>
          ))}
        </select>
        <button type="button" onClick={onReset}>Posadas</button>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
