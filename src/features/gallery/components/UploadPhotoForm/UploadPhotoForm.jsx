import { useRef, useState } from "react";
import { validateImageFile } from "../../utils/imageValidation";
import { isValidImageUrl } from "../../utils/imageValidation";
import "./UploadPhotoForm.css";

const EMPTY = {
  title: "", category: "Campo amplio", author: "", equipment: "", camera: "", exposure: "",
  date: "", location: "", description: "", imageUrl: "", isoGain: "", filters: "", skyLevel: "",
  opticalType: "", aperture: "", mount: "", accessories: "",
};

export default function UploadPhotoForm({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploadStatus, setUploadStatus] = useState("idle");
  const [error, setError] = useState("");
  const fileRef = useRef();

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const selectFile = (event) => {
    const selected = event.target.files?.[0] || null;
    setError(validateImageFile(selected));
    if (!selected || validateImageFile(selected)) { setFile(null); setPreview(""); return; }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const imageUrlPreview = !preview && isValidImageUrl(form.imageUrl) ? form.imageUrl : "";

  const publish = async (event) => {
    event.preventDefault();
    setError("");
    if (!form.title.trim() || !form.author.trim()) { setError("Título y observador son obligatorios."); return; }
    if (!file && !isValidImageUrl(form.imageUrl)) { setError("Selecciona una imagen o ingresá una URL válida."); return; }
    setUploadStatus("subiendo imagen");
    try {
      await onCreate(form, file, (phase) => {
        if (phase === "subiendo") setUploadStatus("subiendo imagen");
        if (phase === "guardando") setUploadStatus("guardando en Firebase");
        if (phase === "publicada") setUploadStatus("publicada");
      });
      setUploadStatus("publicada");
      setForm(EMPTY);
      setFile(null);
      setPreview("");
      if (fileRef.current) fileRef.current.value = "";
      setTimeout(() => { setUploadStatus("idle"); setOpen(false); }, 1400);
    } catch (requestError) {
      setUploadStatus("error");
      setError(requestError.message || "No se pudo publicar.");
    }
  };

  return (
    <div className="upload-photo-form">
      <button type="button" className="upload-photo-form__toggle" onClick={() => setOpen(!open)}>
        {open ? "Cerrar formulario" : "+ Compartir fotografía"}
      </button>
      {open && (
        <form className="upload-photo-form__form" onSubmit={publish}>
          <div className="upload-photo-form__grid">
            {[["title", "Título"], ["author", "Autor / usuario"], ["equipment", "Equipo / telescopio"], ["camera", "Cámara"], ["exposure", "Exposición"], ["date", "Fecha"], ["location", "Lugar"]].map(([name, label]) => (
              <label key={name}>{label}<input name={name} type={name === "date" ? "date" : "text"} value={form[name]} onChange={update} required={["title", "author"].includes(name)} /></label>
            ))}
            <label>Categoría<select name="category" value={form.category} onChange={update}>{["Telescopios", "Galaxias", "Nebulosas", "Lunas", "Planetas", "Campo amplio"].map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <label>Descripción<textarea name="description" value={form.description} onChange={update} rows="3" /></label>
          <label>URL de imagen (alternativa al archivo)<input name="imageUrl" type="url" value={form.imageUrl} onChange={update} placeholder="https://…" /></label>
          {form.category === "Telescopios" ? (
            <fieldset className="upload-photo-form__technical">
              <legend>Datos del equipo</legend>
              {[["opticalType", "Tipo óptico"], ["aperture", "Apertura / distancia focal"], ["mount", "Montura"], ["accessories", "Accesorios"]].map(([name, label]) =>
                <label key={name}>{label}<input name={name} value={form[name]} onChange={update} /></label>)}
            </fieldset>
          ) : (
            <fieldset className="upload-photo-form__technical">
              <legend>Datos de la captura</legend>
              {[["equipment", "Equipo / cámara"], ["exposure", "Exposición"], ["isoGain", "ISO / ganancia"], ["filters", "Filtros"], ["skyLevel", "Cielo / Bortle"]].map(([name, label]) =>
                <label key={name}>{label}<input name={name} value={form[name]} onChange={update} /></label>)}
            </fieldset>
          )}
          <div className="upload-photo-form__actions">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={selectFile} />
            {(preview || imageUrlPreview) && <img src={preview || imageUrlPreview} alt="Vista previa" />}
            <button type="submit" disabled={["subiendo imagen", "guardando en Firebase"].includes(uploadStatus)}>{uploadStatus === "subiendo imagen" ? "Subiendo imagen…" : uploadStatus === "guardando en Firebase" ? "Guardando en Firebase…" : "Publicar"}</button>
          </div>
          {error && <p className="upload-photo-form__error" role="alert">{error}</p>}
          {uploadStatus === "publicada" && <p className="upload-photo-form__success" role="status">Publicada para todos.</p>}
        </form>
      )}
    </div>
  );
}
