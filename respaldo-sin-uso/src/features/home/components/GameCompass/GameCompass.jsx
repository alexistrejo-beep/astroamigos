import "./GameCompass.css";

export default function GameCompass({ onNavigate }) {
  return (
    <section className="game-compass" aria-label="Acceso al juego Telescopio Explorador">
      <div className="game-compass__rail">
        <span>N</span><i /><span>NE</span><i /><span>E</span><i /><span>SE</span><i /><span>S</span><i /><span>SO</span><i /><span>O</span><i /><span>NO</span>
      </div>
      <button onClick={() => onNavigate("juego")}>
        <span className="game-compass__needle" aria-hidden="true">✦</span>
        <strong>Abrir Telescopio Explorador</strong>
        <small>Apunta, identifica y descubre</small>
      </button>
    </section>
  );
}
