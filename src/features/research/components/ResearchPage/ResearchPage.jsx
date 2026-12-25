import { useState } from "react";
import { RESEARCH_STATUS, useResearch } from "../../hooks/useResearch";
import { suggestTopics } from "../../services/researchService";
import AnswerCard from "../AnswerCard/AnswerCard";
import ExternalLink from "../ExternalLink/ExternalLink";
import QuestionBox from "../QuestionBox/QuestionBox";
import ReferencePlacesPanel from "../ReferencePlacesPanel/ReferencePlacesPanel";
import ResearchErrorBoundary from "../ResearchErrorBoundary/ResearchErrorBoundary";
import ResearchStatus from "../ResearchStatus/ResearchStatus";
import SkyGuide from "../SkyGuide/SkyGuide";
import SkyIdentifierHelper from "../SkyIdentifierHelper/SkyIdentifierHelper";
import SuggestedTopics from "../SuggestedTopics/SuggestedTopics";
import "./ResearchPage.css";

const QUICK_TOPICS = suggestTopics(null, 5);

function ResearchResults({ result, onRetry, onOpenExternal }) {
  const localAnswer = result?.localAnswer ?? null;
  const wikiResults = Array.isArray(result?.wikiResults) ? result.wikiResults : [];
  const total = (localAnswer ? 1 : 0) + wikiResults.length;

  return (
    <div className="research__results">
      <div className="research__results-heading">
        <span>Resultados para «{result?.query ?? ""}»</span>
        <span className="mono">{String(total).padStart(2, "0")} FUENTES</span>
      </div>

      {localAnswer && (
        <AnswerCard
          variant="curated"
          title={localAnswer.title}
          summary={localAnswer.summary}
          facts={localAnswer.facts}
          confirmed={localAnswer.confirmed}
          estimates={localAnswer.estimates}
          openQuestions={localAnswer.openQuestions}
          url={localAnswer.wikipediaUrl}
          linkLabel="Artículo en Wikipedia"
          relatedSources={localAnswer.relatedSources}
          onOpenExternal={onOpenExternal}
        />
      )}

      {result?.wikiError && (
        <div className="research__wiki-warning" role="status">
          <span>No pudimos traer artículos de Wikipedia ahora: {result.wikiError}</span>
          <button type="button" onClick={onRetry}>↻ Reintentar</button>
        </div>
      )}

      {wikiResults.map((page) => (
        <AnswerCard key={page.id} variant="wikipedia" title={page.title} summary={page.extract} url={page.url} onOpenExternal={onOpenExternal} />
      ))}

      {!result?.wikiError && wikiResults.length === 0 && localAnswer && (
        <p className="research__note">
          No encontramos artículos extra en Wikipedia para esta pregunta.{" "}
          <ExternalLink href={result?.wikipediaSearchUrl}>Buscar directamente en Wikipedia</ExternalLink>
        </p>
      )}

      <p className="research__disclaimer">
        Los resúmenes ayudan a orientar la consulta, pero no sustituyen la lectura de la página original ni una fuente especializada.
      </p>
    </div>
  );
}

function ResearchPageContent() {
  const { query, setQuery, search, retry, reset, status, result, error, lastQuery, isLoading } = useResearch();
  const [externalNotice, setExternalNotice] = useState("");
  const [themeFilter, setThemeFilter] = useState("Todas");
  const [showFullGuide, setShowFullGuide] = useState(false);

  const ask = (question) => search(question);
  const handleOpenExternal = (name) => setExternalNotice(`«${name ?? "El enlace"}» se abrió en una pestaña nueva, fuera de AstroAmigos.`);

  return (
    <section className="research">
      <header className="research__header">
        <p className="eyebrow">Consulta astronómica</p>
        <h1>Investigar el cielo</h1>
        <p>Preguntas abiertas, respuestas claras y fuentes verificables para profundizar.</p>
      </header>

      <div className="research__layout">
        <div className="research__main">
          <QuestionBox query={query} onQueryChange={setQuery} onSubmit={() => search()} onClear={reset} loading={isLoading} filter={themeFilter} onFilter={setThemeFilter} />
          <SuggestedTopics topics={QUICK_TOPICS} onSelect={ask} />

          <ResearchErrorBoundary title="No pudimos mostrar los resultados" onReset={reset} compact>
            <ResearchStatus
              status={status}
              query={lastQuery}
              error={error}
              suggestions={result?.suggestions ?? QUICK_TOPICS}
              onRetry={retry}
              onSelectTopic={ask}
            />
            {status === RESEARCH_STATUS.SUCCESS && <ResearchResults result={result} onRetry={retry} onOpenExternal={handleOpenExternal} />}
            <p className="research__external-notice" role="status" aria-live="polite">{externalNotice}</p>
          </ResearchErrorBoundary>

          <ResearchErrorBoundary title="No pudimos cargar los lugares de referencia" compact>
            <ReferencePlacesPanel />
          </ResearchErrorBoundary>
        </div>

        <ResearchErrorBoundary title="La guía interactiva tuvo un problema" compact>
          {showFullGuide ? <SkyGuide /> : <SkyIdentifierHelper onOpenGuide={() => setShowFullGuide(true)} />}
        </ResearchErrorBoundary>
      </div>
    </section>
  );
}

/** Página de Investigación protegida: un fallo interno nunca tumba el resto de la app. */
export default function ResearchPage() {
  const [resetKey, setResetKey] = useState(0);
  return (
    <ResearchErrorBoundary title="El módulo de Investigación tuvo un problema" onReset={() => setResetKey((key) => key + 1)}>
      <ResearchPageContent key={resetKey} />
    </ResearchErrorBoundary>
  );
}
