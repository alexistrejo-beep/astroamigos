import { useId, useRef, useState } from "react";
import { ALLOWED_UPLOAD_TYPES, validateTelescopeImage } from "../../utils/imageProcessing";
import "./PhotoSlotPicker.css";

/**
 * Ficha de un lado del comparador: telescopio, foto elegida, miniaturas de las fotos cargadas
 * y opciones para subir un archivo o asignar una URL https:// nueva.
 */
export default function PhotoSlotPicker({ slot, letter, isKids = false, fresh = false, onSelect, onUpload, onAssignUrl }) {
  const baseId = useId();
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [urlOpen, setUrlOpen] = useState(false);
  const [url, setUrl] = useState("");

  const { telescope, photo, photos } = slot;
  if (!telescope) return null;

  const run = async (task, okText) => {
    setBusy(true);
    setMessage({ type: "", text: "Procesando…" });
    try {
      await task();
      setMessage({ type: "ok", text: okText });
      return true;
    } catch (error) {
      setMessage({ type: "error", text: error?.message ?? "No se pudo cargar la foto." });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = validateTelescopeImage(file);
    if (problem) {
      setMessage({ type: "error", text: problem });
      return;
    }
    await run(() => onUpload(file), "¡Foto cargada! Ya está en el comparador.");
  };

  const handleUrl = async (event) => {
    event.preventDefault();
    const ok = await run(() => onAssignUrl(url), "URL asignada.");
    if (ok) {
      setUrl("");
      setUrlOpen(false);
    }
  };

  return (
    <article className={`photo-slot${fresh ? " is-fresh" : ""}`} style={{ "--tone": telescope.accent }} aria-labelledby={`${baseId}-name`}>
      <header className="photo-slot__head">
        <span className="photo-slot__letter" aria-hidden="true">{letter}</span>
        <div>
          <h3 id={`${baseId}-name`}>{telescope.icon} {telescope.name}</h3>
          <p>{isKids ? telescope.kidsBand : telescope.bandDetail}</p>
        </div>
        {fresh && <span className="photo-slot__fresh" role="status">¡Foto nueva!</span>}
      </header>

      {photo && (
        <div className="photo-slot__current">
          <strong>{photo.title}</strong>
          {photo.simulated && <em>Simulación</em>}
          {photo.uploaded && <em className="is-upload">Subida</em>}
          <span className="tabular-nums">{[photo.year, photo.instrument].filter(Boolean).join(" · ")}</span>
          {photo.caption && <p>{photo.caption}</p>}
        </div>
      )}

      <div className="photo-slot__thumbs" role="radiogroup" aria-label={`Fotos de ${telescope.name}`}>
        {photos.map((item) => {
          const active = item.id === photo?.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={active ? "is-active" : ""}
              title={item.title}
              onClick={() => onSelect(item.id)}
            >
              <img src={item.thumb ?? item.src} alt="" loading="lazy" decoding="async" onError={(event) => event.currentTarget.classList.add("is-broken")} />
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      <div className="photo-slot__actions">
        <button type="button" className="photo-slot__upload" onClick={() => fileRef.current?.click()} disabled={busy}>
          ⬆ {busy ? "Cargando…" : isKids ? "Subir mi foto" : "Subir foto"}
        </button>
        <input ref={fileRef} type="file" accept={ALLOWED_UPLOAD_TYPES.join(",")} onChange={handleFile} hidden />
        <button type="button" className="photo-slot__link" onClick={() => setUrlOpen((open) => !open)} aria-expanded={urlOpen} aria-controls={`${baseId}-url`}>
          🔗 {urlOpen ? "Cerrar" : "Asignar URL"}
        </button>
      </div>

      {urlOpen && (
        <form id={`${baseId}-url`} className="photo-slot__url" onSubmit={handleUrl}>
          <label htmlFor={`${baseId}-url-input`}>URL de la imagen (https://)</label>
          <div>
            <input
              id={`${baseId}-url-input`}
              type="url"
              inputMode="url"
              placeholder="https://…/foto.jpg"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              required
            />
            <button type="submit" disabled={busy}>Usar</button>
          </div>
        </form>
      )}

      <p className={`photo-slot__message photo-slot__message--${message.type || "info"}`} role="status" aria-live="polite">{message.text}</p>

      {photo?.credit && (
        <p className="photo-slot__credit">
          {photo.credit}{photo.license ? ` · ${photo.license}` : ""}
          {photo.sourceUrl && <> · <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">fuente ↗</a></>}
        </p>
      )}
    </article>
  );
}
