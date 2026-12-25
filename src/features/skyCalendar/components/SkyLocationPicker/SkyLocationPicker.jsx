import { useEffect, useState } from "react";
import { SKY_CITIES } from "../../data/locations";
import "./SkyLocationPicker.css";

export default function SkyLocationPicker({ location, status, error, onLocate, onChooseCity, onCustomTimeZone }) {
  const [zone, setZone] = useState(location.timeZone);
  useEffect(() => setZone(location.timeZone), [location.timeZone]);
  const chooseCity = (event) => {
    const city = SKY_CITIES.find((item) => item.id === event.target.value);
    if (city) onChooseCity(city);
  };
  const applyZone = (event) => {
    event.preventDefault();
    onCustomTimeZone(zone);
  };
  return (
    <div className="sky-location">
      <div>
        <span>Observador</span>
        <strong>{location.name}, {location.region}</strong>
        <small>{location.lat.toFixed(2)}, {location.lon.toFixed(2)} · {location.timeZone}</small>
      </div>
      <button type="button" onClick={onLocate} disabled={status === "loading"}>
        {status === "loading" ? "Localizando…" : "Usar geolocalización"}
      </button>
      <label>Ciudad rápida
        <select value="" onChange={chooseCity}>
          <option value="">Seleccionar…</option>
          {SKY_CITIES.map((city) => <option key={city.id} value={city.id}>{city.name}, {city.region}</option>)}
        </select>
      </label>
      <form onSubmit={applyZone}>
        <label htmlFor="sky-zone">Zona horaria IANA</label>
        <div><input id="sky-zone" value={zone} onChange={(event) => setZone(event.target.value)} /><button>Aplicar</button></div>
      </form>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
