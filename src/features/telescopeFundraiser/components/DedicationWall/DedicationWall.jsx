import { useEffect, useState } from "react";
import { MAX_DEDICATION_LENGTH } from "../../services/dedicationMessages";
import "./DedicationWall.css";

const RELATIONS = ["Ex alumnos de la escuela", "Abuela/abuelo", "Familia", "Docente", "Vecino/a", "Amigo/a", "Otro"];

export default function DedicationWall({ campaign, messages, status, error, onAdd }) {
  const [form, setForm] = useState({ recipient: campaign?.recipient || "", relationship: "", donorName: "", message: "" });
  const [notice, setNotice] = useState("");

  useEffect(() => setForm((current) => ({ ...current, recipient: campaign?.recipient || "" })), [campaign?.id, campaign?.recipient]);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    const result = onAdd(form);
    if (!result.ok) { setNotice(result.error); return; }
    setNotice("Tu mensaje quedó publicado.");
    setForm((current) => ({ recipient: campaign?.recipient || "", relationship: "", donorName: "", message: "" }));
  };

  return (
    <section className="dedication-wall">
      <header><p className="eyebrow">Muro solidario</p><h3>Mensajes y dedicatorias</h3></header>
      <form onSubmit={submit} noValidate>
        <label>Destinatario / para quién es<input value={form.recipient} maxLength={80} onChange={update("recipient")} /></label>
        <label>Parentesco o vínculo
          <select value={form.relationship} onChange={update("relationship")}>
            <option value="">Elegir…</option>
            {RELATIONS.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>Nombre de quien dona (opcional)<input value={form.donorName} maxLength={40} onChange={update("donorName")} placeholder="Anónimo" /></label>
        <label>Mensaje
          <textarea value={form.message} maxLength={MAX_DEDICATION_LENGTH} onChange={update("message")} rows={3} />
          <small className="tabular-nums">{form.message.length}/{MAX_DEDICATION_LENGTH}</small>
        </label>
        <button type="submit">Publicar dedicatoria</button>
        {(notice || error) && <p role="status" className="dedication-wall__notice">{notice || error}</p>}
      </form>
      {status === "loading" && <p>Cargando mensajes…</p>}
      {status === "empty" && <p className="dedication-wall__empty">Todavía no hay dedicatorias para esta colecta.</p>}
      {messages?.length > 0 && (
        <div className="dedication-wall__messages">
          {[...messages].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).map((item) => (
            <article key={item.id}>
              <p><strong>{item.donorName || "Anónimo"}</strong><span>{item.relationship}</span></p>
              <blockquote>“{item.message}”</blockquote>
              <small>Para: {item.recipient}</small>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
