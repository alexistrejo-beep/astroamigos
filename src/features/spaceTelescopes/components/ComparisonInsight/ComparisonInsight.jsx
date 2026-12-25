import KidsModeToggle from "../KidsModeToggle/KidsModeToggle";
import "./ComparisonInsight.css";

/**
 * Qué diferencia visual hay, cómo beneficia a la ciencia y explicación para niños,
 * con alternador rápido entre ambos modos.
 */
export default function ComparisonInsight({ left, right, explanation, target, sameFrame, mode, onModeChange, isKids }) {
  const copy = explanation ? (isKids ? explanation.kids : explanation.science) : null;
  const a = left?.telescope;
  const b = right?.telescope;

  return (
    <section className={`comparison-insight${isKids ? " is-kids" : ""}`} aria-label="Explicación de la comparación" style={{ "--a": a?.accent, "--b": b?.accent }}>
      <header className="comparison-insight__head">
        <h3>
          <span style={{ color: a?.accent }}>{a?.name}</span> <small>vs.</small> <span style={{ color: b?.accent }}>{b?.name}</span>
        </h3>
        <KidsModeToggle mode={mode} onChange={onModeChange} compact label="Tipo de explicación de esta comparación" />
      </header>

      {target ? (
        <p className="comparison-insight__target">
          <strong>{target.name}</strong> <span>{target.detail}</span>
          {sameFrame && <em>Mismo encuadre</em>}
          <br />
          {isKids ? target.kids : target.science}
        </p>
      ) : (
        <p className="comparison-insight__target comparison-insight__target--mixed">
          {isKids
            ? "Estas dos fotos son de lugares distintos del espacio. ¡Igual puedes ver cómo cambia la forma de mirar de cada telescopio!"
            : "Las fotos elegidas muestran objetos distintos: la comparación sirve para ver el estilo de cada telescopio (color, profundidad, campo). Para comparar el mismo objeto, elige uno de la lista de abajo."}
        </p>
      )}

      {copy ? (
        <div className="comparison-insight__grid">
          <article>
            <h4>{isKids ? "👀 ¿Qué cambia?" : "Diferencia visual"}</h4>
            <p>{copy.difference}</p>
          </article>
          <article>
            <h4>{isKids ? "🌟 ¿Para qué sirve?" : "Beneficio para la ciencia"}</h4>
            <p>{copy.benefit}</p>
          </article>
        </div>
      ) : (
        <p className="comparison-insight__empty ui-state ui-state--empty">Elige dos telescopios distintos para ver la explicación.</p>
      )}
    </section>
  );
}
