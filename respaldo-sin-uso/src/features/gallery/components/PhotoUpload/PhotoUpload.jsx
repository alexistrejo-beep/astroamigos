import { useRef, useState } from "react";
import "./PhotoUpload.css";

const EMPTY = { title: "", category: "Otros", author: "", equipment: "", camera: "", exposure: "", date: "", location: "", description: "" };

export default function PhotoUpload({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [image, setImage] = useState("");
  const fileRef = useRef();

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const readImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  };
  const submit = (event) => {
    event.preventDefault();
    if (!form.title || !form.author || !image) return;
    onAdd({ ...form, id: crypto.randomUUID(), image });
    setForm(EMPTY);
    setImage("");
    setOpen(false);
  };

  return (
    <div className="photo-upload">
      <button className="photo-upload__toggle" onClick={() => setOpen(!open)}>{open ? "Cerrar formulario" : "+ Compartir fotografía"}</button>
      {open && (
        <form className="photo-upload__form" onSubmit={submit}>
          <div className="photo-upload__grid">
            {[
              ["title", "Título"],
              ["author", "Autor"],
              ["equipment", "Equipo / telescopio"],
              ["camera", "Cámara"],
              ["exposure", "Exposición"],
              ["date", "Fecha"],
              ["location", "Lugar"],
            ].map(([name, label]) => (
              <label key={name}>{label}<input name={name} type={name === "date" ? "date" : "text"} value={form[name]} onChange={update} required={["title", "author"].includes(name)} /></label>
            ))}
            <label>Categoría
              <select name="category" value={form.category} onChange={update}>
                {["Telescopios", "Galaxias", "Lunas", "Planetas", "Otros"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
          <label>Descripción<textarea name="description" value={form.description} onChange={update} rows="3" /></label>
          <div className="photo-upload__actions">
            <input ref={fileRef} type="file" accept="image/*" onChange={readImage} required />
            {image && <img src={image} alt="Vista previa" />}
            <button type="submit" disabled={!image}>Publicar</button>
          </div>
        </form>
      )}
    </div>
  );
}
