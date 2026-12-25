import { useMemo, useState } from "react";
import { REFERENCE_CATEGORIES } from "../../data/referenceSources";
import { getReferenceSources } from "../../services/researchService";
import ReferenceCard from "../ReferenceCard/ReferenceCard";
import "./ReferencePlacesPanel.css";

const ALL = "todas";
const categoryLabels = Object.fromEntries(REFERENCE_CATEGORIES.map((category) => [category.id, category.label]));

/** Lugares y guías de referencia, con filtro por tipo y aviso de navegación externa. */
export default function ReferencePlacesPanel() {
  const [activeCategory, setActiveCategory] = useState(ALL);
  const [lastOpened, setLastOpened] = useState(null);

  const sources = useMemo(() => {
    try {
      return getReferenceSources();
    } catch (error) {
      console.error("[AstroAmigos · Investigación] No se pudieron preparar las referencias", error);
      return [];
    }
  }, []);

  const counts = useMemo(() => {
    const result = { [ALL]: sources.length };
    for (const source of sources) result[source.category] = (result[source.category] ?? 0) + 1;
    return result;
  }, [sources]);

  const visible = activeCategory === ALL ? sources : sources.filter((source) => source.category === activeCategory);

  return (
    <section className="reference-places" aria-labelledby="reference-places-title">
      <p className="eyebrow">Lugares de referencia</p>
      <h2 id="reference-places-title">Continuar la investigación</h2>
      <p className="reference-places__intro">Sitios verificados para seguir aprendiendo: guías del cielo, efemérides, enciclopedias y misiones espaciales.</p>

      <div className="reference-places__filters" role="group" aria-label="Filtrar por tipo de referencia">
        {REFERENCE_CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={activeCategory === category.id}
            className={activeCategory === category.id ? "is-active" : ""}
            onClick={() => setActiveCategory(category.id)}
          >
            {category.label}
            <span>{String(counts[category.id] ?? 0).padStart(2, "0")}</span>
          </button>
        ))}
      </div>

      <div className="reference-places__notice">
        <span aria-hidden="true">↗</span>
        <p>
          <strong>Sitios externos.</strong> Cada lugar se abre en una <em>pestaña nueva, fuera de AstroAmigos</em>.
          Tu búsqueda y esta página siguen aquí. El contenido es responsabilidad de cada sitio.
        </p>
      </div>

      <p className="reference-places__opened" role="status" aria-live="polite">
        {lastOpened ? `Abriste «${lastOpened.name}» (${lastOpened.hostname}) en una pestaña nueva. AstroAmigos sigue abierto en esta.` : ""}
      </p>

      {visible.length ? (
        <div className="reference-places__grid">
          {visible.map((source) => (
            <ReferenceCard
              key={source.id}
              source={source}
              categoryLabel={categoryLabels[source.category] ?? ""}
              onOpen={(opened) => setLastOpened({ name: opened?.name ?? "el sitio", hostname: opened?.hostname ?? "" })}
            />
          ))}
        </div>
      ) : (
        <p className="reference-places__empty">No hay referencias en esta categoría por ahora.</p>
      )}
    </section>
  );
}
