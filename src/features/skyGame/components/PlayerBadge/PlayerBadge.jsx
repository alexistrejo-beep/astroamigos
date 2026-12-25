import { useState } from "react";
import { MAX_NAME } from "../../hooks/useSkyGame";
import AstronomerAvatar from "../AstronomerAvatar/AstronomerAvatar";
import "./PlayerBadge.css";

/** Identidad del jugador con edición del nombre en línea (se guarda en localStorage). */
export default function PlayerBadge({ astronomer, nickname, difficulty, onRename, onChange }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(nickname);
  const [error, setError] = useState(null);

  const start = () => { setDraft(nickname); setError(null); setEditing(true); };
  const save = (e) => {
    e.preventDefault();
    const err = onRename(draft);
    if (err) setError(err);
    else setEditing(false);
  };

  return (
    <div className="player-badge">
      <AstronomerAvatar astronomer={astronomer} size={52} />
      <div className="player-badge__text">
        {editing ? (
          <form className="player-badge__form" onSubmit={save}>
            <label htmlFor="player-rename" className="visually-hidden">Nuevo nombre</label>
            <input
              id="player-rename"
              value={draft}
              maxLength={MAX_NAME}
              autoFocus
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
              aria-invalid={!!error}
              aria-describedby={error ? "player-rename-error" : undefined}
            />
            <button type="submit">Guardar</button>
            <button type="button" className="ghost" onClick={() => setEditing(false)}>Cancelar</button>
          </form>
        ) : (
          <strong>
            {nickname}
            <button type="button" className="player-badge__edit" onClick={start} aria-label="Editar nombre" title="Editar nombre">✎</button>
          </strong>
        )}
        {error && editing ? <small id="player-rename-error" className="player-badge__error">{error}</small> : (
          <span>{astronomer.title} · <b>{difficulty.symbol} {difficulty.name}</b></span>
        )}
      </div>
      <button type="button" className="player-badge__change" onClick={onChange}>Cambiar personaje</button>
    </div>
  );
}
