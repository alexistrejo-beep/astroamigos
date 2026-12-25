import { useCuriosity } from "../../hooks/useCuriosity";
import "./CuriositySpark.css";

/** Disparador de curiosidad: revela un dato real de un objeto del cielo y propone buscarlo en el juego. */
export default function CuriositySpark({ objects, onExplore, onResearch }) {
  const { status, current, spark } = useCuriosity(objects);

  return (
    <section className="spark" aria-live="polite">
      <div className="spark__intro">
        <p className="eyebrow">Chispa de curiosidad</p>
        <h2>¿Qué hay ahí arriba?</h2>
        <p>Pulsa el botón y descubre un dato real de un objeto del cielo. Después, ve a buscarlo con tu brújula.</p>
        <button type="button" className="spark__button" onClick={spark} disabled={status === "empty"}>
          <span aria-hidden="true">✺</span> {status === "revealed" ? "Otra chispa" : "Encender la curiosidad"}
        </button>
      </div>

      {status === "empty" && <p className="spark__empty">No hay datos disponibles ahora mismo.</p>}
      {status === "idle" && (
        <div className="spark__placeholder" aria-hidden="true"><span>?</span></div>
      )}
      {status === "revealed" && current && (
        <article className="spark__card" key={current.id} style={{ "--obj": current.color }}>
          <span className="spark__chip mono">{current.category.toUpperCase()}</span>
          <h3>{current.name}</h3>
          <p>{current.fact}</p>
          <dl className="mono">
            {current.data.slice(0, 2).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="spark__actions">
            <button type="button" onClick={() => onExplore(current.id)}>Buscarlo en el cielo →</button>
            <button type="button" className="ghost" onClick={onResearch}>Investigar más</button>
            {current.sources[0] && <a href={current.sources[0].url} target="_blank" rel="noreferrer">{current.sources[0].label} ↗</a>}
          </div>
        </article>
      )}
    </section>
  );
}
