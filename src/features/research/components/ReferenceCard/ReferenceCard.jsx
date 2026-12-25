import ExternalLink from "../ExternalLink/ExternalLink";
import "./ReferenceCard.css";

/** Tarjeta de un lugar / sitio de referencia. `source` viene ya validado por getReferenceSources(). */
export default function ReferenceCard({ source, categoryLabel = "", onOpen }) {
  if (!source) return null;
  const { name, organization, description, infoTypes = [], language, hostname, url, isAvailable, category } = source;

  return (
    <article className={`reference-card reference-card--${category ?? "general"}${isAvailable ? "" : " is-unavailable"}`}>
      <header className="reference-card__head">
        <span className="reference-card__org">{organization}</span>
        {categoryLabel && <span className="reference-card__category">{categoryLabel}</span>}
      </header>

      <h3>{name}</h3>
      <p>{description}</p>

      {infoTypes.length > 0 && (
        <ul className="reference-card__tags" aria-label="Tipo de información">
          {infoTypes.map((type) => <li key={type}>{type}</li>)}
        </ul>
      )}

      <footer className="reference-card__footer">
        <span className="reference-card__host">
          {hostname || "Sin dirección válida"}
          {language && <> · {language}</>}
        </span>
        <ExternalLink href={url} onOpen={() => onOpen?.(source)} className="reference-card__link">
          Visitar lugar
        </ExternalLink>
      </footer>
    </article>
  );
}
