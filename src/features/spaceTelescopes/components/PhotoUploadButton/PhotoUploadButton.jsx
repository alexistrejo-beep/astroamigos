import { useId, useRef, useState } from "react";
import { ALLOWED_UPLOAD_TYPES, validateTelescopeImage } from "../../utils/imageProcessing";
import "./PhotoUploadButton.css";

/**
 * Botón para subir una foto desde archivo.
 * `onUpload(file, { makeActive, telescopeId })` debe devolver una promesa con el id de la foto.
 * Si se pasan `telescopes`, muestra un selector para elegir a qué telescopio pertenece.
 */
export default function PhotoUploadButton({ onUpload, telescopes = null, defaultMakeActive = false, label = "Subir foto" }) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [makeActive, setMakeActive] = useState(defaultMakeActive);
  const [telescopeId, setTelescopeId] = useState(telescopes?.[0]?.id ?? "");

  const handleChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // permite volver a elegir el mismo archivo
    if (!file) return;

    const problem = validateTelescopeImage(file);
    if (problem) {
      setMessage({ type: "error", text: problem });
      return;
    }

    setBusy(true);
    setMessage({ type: "", text: "Procesando foto…" });
    try {
      await onUpload?.(file, { makeActive, telescopeId: telescopes ? telescopeId || null : undefined });
      setMessage({ type: "ok", text: "¡Foto agregada!" });
    } catch (error) {
      setMessage({ type: "error", text: error?.message ?? "No se pudo subir la foto." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="photo-upload">
      <div className="photo-upload__row">
        {telescopes && (
          <label className="photo-upload__select">
            <span>Telescopio</span>
            <select value={telescopeId} onChange={(event) => setTelescopeId(event.target.value)}>
              {telescopes.map((telescope) => <option key={telescope.id} value={telescope.id}>{telescope.shortName}</option>)}
              <option value="">Sin asignar</option>
            </select>
          </label>
        )}
        <button type="button" className="photo-upload__button" onClick={() => inputRef.current?.click()} disabled={busy}>
          <span aria-hidden="true">⬆</span> {busy ? "Subiendo…" : label}
        </button>
        <input ref={inputRef} id={inputId} type="file" accept={ALLOWED_UPLOAD_TYPES.join(",")} onChange={handleChange} hidden />
      </div>
      {(!telescopes || telescopeId) && (
        <label className="photo-upload__check">
          <input type="checkbox" checked={makeActive} onChange={(event) => setMakeActive(event.target.checked)} />
          Usarla como foto principal
        </label>
      )}
      <p className={`photo-upload__message photo-upload__message--${message.type || "info"}`} role="status" aria-live="polite">{message.text}</p>
    </div>
  );
}
