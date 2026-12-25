import { useEffect, useState } from "react";
import { formatInZone } from "../../utils/skyTimeEngine";
import { compassFromAzimuth, dateToZonedWallTime, zonedWallTimeToDate } from "../../utils/skyCoordinates";
import "./CatalogObjectForm.css";

const emptyForm = (seed, date, timeZone) => ({
  observedLocal: dateToZonedWallTime(date ?? new Date(), timeZone),
  name: seed?.name ?? "",
  category: seed?.category ?? "Otro",
  mag: Number.isFinite(seed?.mag) ? String(Number(seed.mag.toFixed(1))) : "",
  az: Number.isFinite(seed?.az) ? seed.az.toFixed(2) : "",
  alt: Number.isFinite(seed?.alt) ? seed.alt.toFixed(2) : "",
  notes: "",
});

/**
 * Registro de un objeto nuevo en el catálogo propio (código correlativo AA-XX).
 * La posición se toma de la mira o del objeto seleccionado, y puede ajustarse a mano.
 */
export default function CatalogObjectForm({ seed, nextCode, categories, date, location, onSubmit, onCancel, onUseReticle }) {
  const [form, setForm] = useState(() => emptyForm(seed, date, location?.timeZone));
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState("idle");

  // Un "seed" nuevo (p. ej. "Registrar aquí" desde la mira) recarga la posición.
  // Se reinicia sólo con un seed nuevo o al cambiar de ubicación (no en cada tic del reloj en vivo).
  useEffect(() => { setForm(emptyForm(seed, date, location?.timeZone)); setFormError(""); setStatus("idle"); }, [seed, location?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const observedDate = zonedWallTimeToDate(form.observedLocal, location?.timeZone);
  const time = formatInZone(observedDate ?? date, location?.timeZone);
  const azNumber = Number(form.az);

  const submit = (event) => {
    event.preventDefault();
    setStatus("loading");
    try {
      if (!observedDate) throw new Error("Revisá la fecha y hora local de observación.");
      const created = onSubmit?.({ ...form, az: Number(form.az), alt: Number(form.alt), observedAt: observedDate.toISOString() });
      setStatus("success");
      setFormError("");
      setForm(emptyForm(null, date, location?.timeZone));
      return created;
    } catch (error) {
      setStatus("error");
      setFormError(error?.message || "No se pudo registrar el objeto.");
      return null;
    }
  };

  return (
    <form className="catalog-form" onSubmit={submit} aria-label="Registrar objeto nuevo">
      <header>
        <div>
          <p className="eyebrow">Objeto nuevo</p>
          <h4>Se registrará como <span className="catalog-form__code tabular-nums">{nextCode}</span></h4>
        </div>
        {onCancel && <button type="button" className="catalog-form__ghost" onClick={onCancel}>Cerrar</button>}
      </header>
      <div className="catalog-form__grid">
        <label className="catalog-form__wide">Nombre
          <input required maxLength={80} value={form.name} onChange={set("name")} placeholder="Ej.: Mancha difusa junto a Acrux" />
        </label>
        <label>Tipo de objeto
          <select value={form.category} onChange={set("category")}>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>Magnitud estimada
          <input inputMode="decimal" className="tabular-nums" value={form.mag} onChange={set("mag")} placeholder="ej. 6.5" />
        </label>
        <label>Acimut (°)
          <input required type="number" step="0.01" min="0" max="360" className="tabular-nums" value={form.az} onChange={set("az")} />
        </label>
        <label>Altura (°)
          <input required type="number" step="0.01" min="-90" max="90" className="tabular-nums" value={form.alt} onChange={set("alt")} />
        </label>
        <label className="catalog-form__wide">Fecha y hora local de observación ({location?.timeZone ?? "UTC"})
          <input required type="datetime-local" className="tabular-nums" value={form.observedLocal} onChange={set("observedLocal")} />
        </label>
        <p className="catalog-form__meta tabular-nums catalog-form__wide">
          Rumbo <b>{Number.isFinite(azNumber) && form.az !== "" ? compassFromAzimuth(azNumber) : "—"}</b> · observado <time dateTime={time.isoUtc}>{time.local}</time> · {location?.name}
        </p>
        <label className="catalog-form__wide">Notas
          <textarea rows={2} maxLength={500} value={form.notes} onChange={set("notes")} placeholder="Instrumento, aspecto, condiciones del cielo…" />
        </label>
      </div>
      {formError && <p className="catalog-form__error" role="alert">{formError}</p>}
      {status === "success" && <p className="catalog-form__ok" role="status">Objeto agregado a tu catálogo y fijado en el cielo.</p>}
      <div className="catalog-form__actions">
        {onUseReticle && <button type="button" className="catalog-form__ghost" onClick={onUseReticle}>Usar posición de la mira</button>}
        <button type="submit" disabled={status === "loading"}>Agregar al catálogo</button>
      </div>
    </form>
  );
}
