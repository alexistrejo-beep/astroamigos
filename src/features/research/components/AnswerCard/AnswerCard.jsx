import { useState } from "react";
import ExternalLink from "../ExternalLink/ExternalLink";
import "./AnswerCard.css";

/**
 * Tarjeta de respuesta.
 * - variant="curated": respuesta de la base de AstroAmigos (summary + facts + fuentes relacionadas).
 * - variant="wikipedia": resumen de un artículo de Wikipedia en español.
 */
export default function AnswerCard({
  variant = "wikipedia",
  title = "Sin título",
  summary = "",
  facts = [],
  confirmed = [],
  estimates = [],
  openQuestions = [],
  url,
  linkLabel = "Leer artículo completo",
  sourceLabel,
  relatedSources = [],
  onOpenExternal,
}) {
  const isCurated = variant === "curated";
  const safeFacts = Array.isArray(facts) ? facts.filter(Boolean) : [];
  const confirmedItems = (Array.isArray(confirmed) && confirmed.length ? confirmed : (isCurated ? safeFacts : [])).filter(Boolean);
  const estimateItems = (Array.isArray(estimates) ? estimates : []).filter(Boolean);
  const openItems = (Array.isArray(openQuestions) ? openQuestions : []).filter(Boolean);
  const [copied, setCopied] = useState(false);
  const copySummary = async () => {
    try { await navigator.clipboard?.writeText(`${title}\n\n${summary}`); setCopied(true); }
    catch { setCopied(false); }
  };
  const safeRelated = Array.isArray(relatedSources) ? relatedSources.filter((source) => source?.url) : [];

  return (
    <article className={`answer-card answer-card--${isCurated ? "curated" : "wikipedia"}`}>
      <div className="answer-card__meta">
        <span>{sourceLabel ?? (isCurated ? "✦ Respuesta AstroAmigos" : "Wikipedia en español")}</span>
        <span className="answer-card__certainty">{isCurated ? "Síntesis curada" : "Verificar en fuente original"}</span>
      </div>

      <h2>{title}</h2>
      {summary ? <p className="answer-card__summary">{summary}</p> : <p className="answer-card__summary is-muted">Este artículo no trae resumen; ábrelo para leerlo completo.</p>}

      {isCurated && (
        <div className="answer-card__sections">
          {confirmedItems.length > 0 && <section><h3>Confirmado</h3><ul>{confirmedItems.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}
          {estimateItems.length > 0 && <section><h3>Estimaciones actuales</h3><ul>{estimateItems.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}
          {openItems.length > 0 && <section><h3>Aún en investigación</h3><ul>{openItems.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}
        </div>
      )}
      {!isCurated && safeFacts.length > 0 && <ul className="answer-card__facts">{safeFacts.map((fact, index) => <li key={index}>{fact}</li>)}</ul>}

      <footer className="answer-card__footer">
        {safeRelated.length > 0 ? (
          <div className="answer-card__related">
            <span>Profundizar en:</span>
            {safeRelated.map((source) => (
              <ExternalLink key={source.id ?? source.url} href={source.url} onOpen={() => onOpenExternal?.(source.name)} className="answer-card__chip" showIcon={false}>
                {source.name}
              </ExternalLink>
            ))}
          </div>
        ) : <span />}
        {isCurated && <button type="button" className="answer-card__copy" onClick={copySummary}>{copied ? "Copiado" : "Copiar respuesta"}</button>}
        <ExternalLink href={url} onOpen={() => onOpenExternal?.(title)} className="answer-card__link">{linkLabel}</ExternalLink>
      </footer>
    </article>
  );
}
