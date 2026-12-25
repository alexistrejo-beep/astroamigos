import { useId, useState } from "react";
import { COMPARISON_VIEWS, telescopeComparisons } from "../../data/telescopeComparisons";
import ComparisonCard from "../ComparisonCard/ComparisonCard";
import KidsModeToggle from "../KidsModeToggle/KidsModeToggle";
import "./TelescopeComparisonsSection.css";

/** Subsección "Comparaciones de fotos de telescopios", con pestañas por comparación. */
export default function TelescopeComparisonsSection({ comparisons = telescopeComparisons, mode, onModeChange, isKids = false }) {
  const baseId = useId();
  const items = Array.isArray(comparisons) ? comparisons.filter(Boolean) : [];
  const [activeId, setActiveId] = useState(items[0]?.id ?? null);
  const [view, setView] = useState(COMPARISON_VIEWS.SLIDER);
  const active = items.find((item) => item.id === activeId) ?? items[0];

  if (!active) return null;

  const handleTabKeys = (event) => {
    const index = items.findIndex((item) => item.id === active.id);
    let next = null;
    if (event.key === "ArrowRight") next = items[(index + 1) % items.length];
    if (event.key === "ArrowLeft") next = items[(index - 1 + items.length) % items.length];
    if (!next) return;
    event.preventDefault();
    setActiveId(next.id);
    document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
  };

  return (
    <section className="telescope-comparisons" aria-labelledby={`${baseId}-title`}>
      <div className="telescope-comparisons__head">
        <div>
          <p className="eyebrow">{isKids ? "Juego de las diferencias" : "Comparaciones de fotos"}</p>
          <h2 id={`${baseId}-title`}>{isKids ? "¿Qué ve cada telescopio?" : "Comparaciones de fotos de telescopios"}</h2>
          <p className="telescope-comparisons__intro">
            {isKids
              ? "Mira el mismo lugar del espacio con distintos telescopios. ¡Desliza la línea y descubre lo que cambia!"
              : "Las mismas regiones del cielo vistas en distintas longitudes de onda e instrumentos, y una comparación a escala del campo de visión."}
          </p>
        </div>
        <KidsModeToggle mode={mode} onChange={onModeChange} compact label="Tipo de explicación de las comparaciones" />
      </div>

      <div className="telescope-comparisons__tabs" role="tablist" aria-label="Comparaciones disponibles" onKeyDown={handleTabKeys}>
        {items.map((item) => {
          const selected = item.id === active.id;
          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              className={selected ? "is-active" : ""}
              style={{ "--accent": item.accent }}
              onClick={() => setActiveId(item.id)}
            >
              <small>{item.category}</small>
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${active.id}`} className="telescope-comparisons__panel">
        <ComparisonCard key={active.id} comparison={active} isKids={isKids} view={view} onViewChange={setView} />
      </div>
    </section>
  );
}
