import { useState } from "react";
import { ASTRONOMERS, getAstronomer } from "../../data/astronomers";
import { DEFAULT_DIFFICULTY, getDifficulty } from "../../data/difficulties";
import { MAX_NAME } from "../../hooks/useSkyGame";
import AstronomerAvatar from "../AstronomerAvatar/AstronomerAvatar";
import DifficultyPicker from "../DifficultyPicker/DifficultyPicker";
import "./CharacterSelect.css";

/** Pantalla inicial del juego: elegir astrónomo/astrónoma, escribir su nombre y la dificultad, o continuar una bitácora. */
export default function CharacterSelect({ savedProfiles, onConfirm }) {
  const [selected, setSelected] = useState(ASTRONOMERS[0].id);
  const [nickname, setNickname] = useState(ASTRONOMERS[0].suggestedName);
  const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY);
  const [touched, setTouched] = useState(false);

  const trimmed = nickname.trim();
  const error = trimmed.length === 0 ? "Escribe un nombre para tu astrónomo/a." : null;

  const pick = (id) => {
    const prev = getAstronomer(selected);
    setSelected(id);
    // Si el nombre era la sugerencia del personaje anterior, cambiarlo por la nueva
    if (!trimmed || nickname === prev.suggestedName) setNickname(getAstronomer(id).suggestedName);
  };

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!error) onConfirm(selected, trimmed, difficulty);
  };

  return (
    <section className="char-select">
      <header className="char-select__header">
        <p className="eyebrow">Cazadores del Cielo</p>
        <h1>Elige tu astrónomo o astrónoma</h1>
        <p>Ponle tu propio nombre: cada personaje guarda su bitácora, sus misiones y sus insignias.</p>
      </header>

      {savedProfiles.length > 0 && (
        <div className="char-select__saved">
          <span className="mono">CONTINUAR BITÁCORA</span>
          <div>
            {savedProfiles.map((p) => (
              <button key={`${p.characterId}:${p.nickname}`} type="button" onClick={() => onConfirm(p.characterId, p.nickname)}>
                <AstronomerAvatar astronomer={getAstronomer(p.characterId)} size={34} />
                <span>
                  <b>{p.nickname}</b>
                  <small className="mono">{getDifficulty(p.difficulty).symbol} {p.found} OBJ · {p.score} PTS</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={submit}>
        <h2 className="char-select__step"><span className="mono">01</span> Personaje</h2>
        <div className="char-select__grid" role="radiogroup" aria-label="Personajes">
          {ASTRONOMERS.map((a) => (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={selected === a.id}
              className={`char-card ${selected === a.id ? "char-card--selected" : ""}`}
              style={{ "--accent": a.look.accent }}
              onClick={() => pick(a.id)}
            >
              <AstronomerAvatar astronomer={a} size={92} />
              <strong>{a.title}</strong>
              <span>{a.specialty}</span>
            </button>
          ))}
        </div>

        <h2 className="char-select__step"><span className="mono">02</span> Dificultad</h2>
        <DifficultyPicker value={difficulty} onChange={setDifficulty} />

        <h2 className="char-select__step"><span className="mono">03</span> Nombre</h2>
        <div className="char-select__name">
          <label htmlFor="sky-nickname">Nombre de tu astrónomo/a</label>
          <div>
            <input
              id="sky-nickname"
              value={nickname}
              maxLength={MAX_NAME}
              onChange={(e) => setNickname(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && !!error}
              aria-describedby="sky-nickname-help"
              autoComplete="off"
            />
            <button type="submit">Comenzar observación ✦</button>
          </div>
          <small id="sky-nickname-help" className={touched && error ? "is-error" : ""}>
            {touched && error ? error : `Máximo ${MAX_NAME} caracteres. Podrás editarlo después. Se guarda solo en este navegador.`}
          </small>
        </div>
      </form>
    </section>
  );
}
