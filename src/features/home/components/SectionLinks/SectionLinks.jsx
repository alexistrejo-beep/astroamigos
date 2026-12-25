import { SECTIONS } from "../../data/homeContent";
import "./SectionLinks.css";

/** Accesos rápidos a todas las secciones de AstroAmigos. */
export default function SectionLinks({ onNavigate }) {
  return (
    <section className="section-links" aria-labelledby="section-links-title">
      <h2 id="section-links-title">¿Por dónde empiezas?</h2>
      <div className="section-links__grid">
        {SECTIONS.map((s) => (
          <button key={s.id} type="button" className="section-link" onClick={() => onNavigate(s.id)}>
            <span className="section-link__symbol" aria-hidden="true">{s.symbol}</span>
            <strong>{s.title}</strong>
            <span className="section-link__desc">{s.description}</span>
            <span className={`section-link__status mono ${s.status}`}>{s.status === "ready" ? "ABRIR →" : "EN CONSTRUCCIÓN"}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
