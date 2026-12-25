import { useEffect, useId, useState } from "react";
import "./PhotoEditForm.css";

const toForm = (photo) => ({
  title: photo?.title ?? "",
  caption: photo?.caption ?? "",
  note: photo?.note ?? "",
  featured: Boolean(photo?.featured),
  telescopeId: photo?.telescopeId ?? "",
});

/** Formulario para editar título, pie de foto, nota, destacado y telescopio de una foto. */
export default function PhotoEditForm({ photo, telescopes = [], onSave, onCancel }) {
  const baseId = useId();
  const [form, setForm] = useState(() => toForm(photo));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setForm(toForm(photo)), [photo?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("El título no puede quedar vacío.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave?.({ ...form, telescopeId: form.telescopeId || null });
    } catch (saveError) {
      setError(saveError?.message ?? "No se pudo guardar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="photo-edit" onSubmit={submit}>
      <label htmlFor={`${baseId}-title`}>Título</label>
      <input id={`${baseId}-title`} name="title" value={form.title} onChange={update} maxLength={80} required />

      <label htmlFor={`${baseId}-caption`}>Pie de foto</label>
      <input id={`${baseId}-caption`} name="caption" value={form.caption} onChange={update} maxLength={220} placeholder="Qué se ve en la foto" />

      <label htmlFor={`${baseId}-note`}>Nota</label>
      <textarea id={`${baseId}-note`} name="note" value={form.note} onChange={update} maxLength={600} rows={3} placeholder="Apuntes personales mientras pruebas" />

      <div className="photo-edit__row">
        {telescopes.length > 0 && (
          <label className="photo-edit__inline">
            Telescopio
            <select name="telescopeId" value={form.telescopeId} onChange={update}>
              {telescopes.map((telescope) => <option key={telescope.id} value={telescope.id}>{telescope.shortName}</option>)}
              <option value="">Sin asignar</option>
            </select>
          </label>
        )}
        <label className="photo-edit__check">
          <input type="checkbox" name="featured" checked={form.featured} onChange={update} /> ★ Destacada
        </label>
      </div>

      {error && <p className="photo-edit__error" role="alert">{error}</p>}

      <div className="photo-edit__actions">
        <button type="submit" disabled={saving}>{saving ? "Guardando…" : "Guardar cambios"}</button>
        <button type="button" className="is-secondary" onClick={() => onCancel?.()}>Cancelar</button>
      </div>
    </form>
  );
}
