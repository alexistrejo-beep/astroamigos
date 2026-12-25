import { useState } from "react";
import "./HemisphereLocationBar.css";

const browserZone = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Argentina/Buenos_Aires"; }
  catch { return "America/Argentina/Buenos_Aires"; }
};

export default function HemisphereLocationBar({ locations, location, onLocation, hemisphere, onHemisphere, onAdd, onRemove, onLocate, geoStatus }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", lat: "", lon: "", hemisphere: "Sur", timeZone: browserZone() });
  const [formError, setFormError] = useState("");
  const isCustom = location?.id?.startsWith("custom-");

  const submit = (event) => {
    event.preventDefault();
    try { onAdd(form); setOpen(false); setFormError(""); setForm({ name: "", lat: "", lon: "", hemisphere: "Sur", timeZone: browserZone() }); }
    catch (error) { setFormError(error.message); }
  };

  // Al escribir la latitud se sugiere el hemisferio (se puede cambiar a mano).
  const setLat = (value) => {
    const lat = Number(value);
    setForm((current) => ({ ...current, lat: value, hemisphere: value !== "" && Number.isFinite(lat) ? (lat >= 0 ? "Norte" : "Sur") : current.hemisphere }));
  };

  return (
    <section className="sky-location-bar" aria-label="Ubicación y hemisferio">
      <label>Ubicación
        <select value={location?.id || ""} onChange={(event) => onLocation(event.target.value)}>
          {locations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <fieldset>
        <legend>Hemisferio</legend>
        {["Sur", "Norte"].map((item) => (
          <button type="button" key={item} className={hemisphere === item ? "active" : ""} aria-pressed={hemisphere === item} onClick={() => onHemisphere(item)}>
            Hemisferio {item}
          </button>
        ))}
      </fieldset>
      <div className="sky-location-bar__tools">
        <button type="button" className="sky-location-bar__add" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
          {open ? "Cerrar" : "Agregar ubicación"}
        </button>
        {onLocate && <button type="button" className="sky-location-bar__add" onClick={onLocate} disabled={geoStatus?.state === "loading"}>📍 Usar mi ubicación</button>}
        {isCustom && onRemove && <button type="button" className="sky-location-bar__add sky-location-bar__remove" onClick={() => onRemove(location.id)}>Quitar esta ubicación</button>}
      </div>
      <p className="sky-location-bar__info tabular-nums">
        {location?.lat?.toFixed?.(2)}°, {location?.lon?.toFixed?.(2)}° · {location?.timeZone}
        {geoStatus?.message && <span role="status" className={`sky-location-bar__geo sky-location-bar__geo--${geoStatus.state}`}> · {geoStatus.message}</span>}
      </p>
      {open && (
        <form className="sky-location-bar__form" onSubmit={submit}>
          <label>Ciudad<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label>Latitud<input required type="number" step="any" min="-90" max="90" value={form.lat} onChange={(event) => setLat(event.target.value)} /></label>
          <label>Longitud<input required type="number" step="any" min="-180" max="180" value={form.lon} onChange={(event) => setForm({ ...form, lon: event.target.value })} /></label>
          <label>Hemisferio<select value={form.hemisphere} onChange={(event) => setForm({ ...form, hemisphere: event.target.value })}><option>Sur</option><option>Norte</option></select></label>
          <label>Zona horaria IANA<input required value={form.timeZone} onChange={(event) => setForm({ ...form, timeZone: event.target.value })} placeholder="America/Argentina/Buenos_Aires" /></label>
          {formError && <p role="alert">{formError}</p>}
          <button type="submit">Guardar ubicación</button>
        </form>
      )}
    </section>
  );
}
