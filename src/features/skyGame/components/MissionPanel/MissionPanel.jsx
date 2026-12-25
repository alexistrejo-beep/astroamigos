import { CHAPTERS, MISSIONS } from "../../data/missions";
import { getSkyObject } from "../../data/skyObjects";
import { buildHint, POINTS, scaled } from "../../logic/missions";
import DifficultyPicker from "../DifficultyPicker/DifficultyPicker";
import "./MissionPanel.css";

/** Panel de consignas: modo, dificultad, misión actual (simple o ronda), pista, progreso y puntuación. */
export default function MissionPanel({
  mode, mission, target, book, difficulty, hintUsed, rank, totalObjects,
  onMode, onDifficulty, onHint, onSkip, onRestart,
}) {
  const hint = target && hintUsed ? buildHint(target, difficulty) : null;
  const allDone = mode === "missions" && !mission;
  const completedCount = new Set(book.completedMissions.map((m) => m.missionId)).size;
  const missionPoints = scaled(hintUsed && difficulty.hintPenalty ? POINTS.missionWithHint : POINTS.missionNoHint, difficulty);
  const isRound = mission && mission.targets.length > 1;

  return (
    <section className="mission-panel" aria-label="Misiones">
      <div className="mission-panel__modes" role="tablist" aria-label="Modo de juego">
        <button type="button" role="tab" aria-selected={mode === "missions"} className={mode === "missions" ? "active" : ""} onClick={() => onMode("missions")}>Misiones</button>
        <button type="button" role="tab" aria-selected={mode === "free"} className={mode === "free" ? "active" : ""} onClick={() => onMode("free")}>Exploración libre</button>
      </div>

      <DifficultyPicker value={difficulty.id} onChange={onDifficulty} compact />

      {mode === "missions" && mission && (
        <div className="mission-panel__body">
          <p className="mission-panel__count mono">
            {CHAPTERS[mission.chapter].toUpperCase()} · MISIÓN {String(book.missionIndex + 1).padStart(2, "0")}/{MISSIONS.length}
          </p>
          <div className="mission-panel__bar" aria-hidden="true"><span style={{ width: `${(book.missionIndex / MISSIONS.length) * 100}%` }} /></div>
          <h2>{isRound && <span className="mission-panel__round mono">RONDA</span>}{mission.title}</h2>
          {mission.description && <p className="mission-panel__how">{mission.description}</p>}

          {isRound && (
            <ul className="mission-panel__targets">
              {mission.targets.map((id) => {
                const done = book.missionProgress.includes(id);
                const obj = getSkyObject(id);
                return (
                  <li key={id} className={done ? "done" : ""}>
                    <span aria-hidden="true">{done ? "✓" : "○"}</span>
                    {obj.name}
                    <span className="visually-hidden">{done ? "encontrado" : "pendiente"}</span>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mission-panel__how">
            Lleva el objeto al círculo central y pulsa <b>Identificar</b>, o haz clic sobre él.
            Recompensa: <b className="mono">{missionPoints} pts</b>{isRound && <> + {scaled(POINTS.roundStep, difficulty)} por cada objeto de la ronda</>}.
          </p>

          {hint && (
            <div className="mission-panel__hint" role="status">
              <strong>Pista{isRound ? ` · ${target.name}` : ""}</strong>
              <p>{hint.direction}</p>
              {hint.clue && <p>{hint.clue}</p>}
              {difficulty.compassTarget !== "never" && <small>La brújula marca el objetivo con un rombo dorado.</small>}
            </div>
          )}
          {!hint && difficulty.compassTarget === "always" && (
            <p className="mission-panel__assist">☾ Modo novato: la brújula ya señala el objetivo con un rombo dorado.</p>
          )}

          <div className="mission-panel__actions">
            <button type="button" onClick={onHint} disabled={hintUsed}>
              {hintUsed ? "Pista activa" : `Pedir pista (H)${difficulty.hintPenalty ? ` · ${scaled(POINTS.missionWithHint, difficulty)} pts` : " · gratis"}`}
            </button>
            <button type="button" className="ghost" onClick={onSkip}>Saltar</button>
          </div>
        </div>
      )}

      {allDone && (
        <div className="mission-panel__body mission-panel__done">
          <h2>¡Completaste toda la ruta de misiones!</h2>
          <p>Sigue en exploración libre, prueba otra dificultad o vuelve a empezar la ruta.</p>
          <button type="button" onClick={onRestart}>Repetir misiones</button>
        </div>
      )}

      {mode === "free" && (
        <div className="mission-panel__body">
          <h2>Exploración libre</h2>
          <p className="mission-panel__how">Recorre el cielo a tu ritmo. Centra cualquier punto o mancha interesante y pulsa <b>Identificar</b>: cada objeto nuevo suma {scaled(POINTS.newDiscovery, difficulty)} puntos a tu bitácora.</p>
        </div>
      )}

      <dl className="mission-panel__stats mono">
        <div><dt>PUNTOS</dt><dd>{book.score}</dd></div>
        <div><dt>BITÁCORA</dt><dd>{book.entries.length}/{totalObjects}</dd></div>
        <div><dt>MISIONES</dt><dd>{completedCount}/{MISSIONS.length}</dd></div>
        <div><dt>RANGO</dt><dd>{rank.name}</dd></div>
      </dl>
      {rank.next && <p className="mission-panel__next">Siguiente rango: <b>{rank.next.name}</b> con {rank.next.min} objetos.</p>}
    </section>
  );
}
