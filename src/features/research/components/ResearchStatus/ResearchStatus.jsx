import { RESEARCH_STATUS } from "../../hooks/useResearch";
import SuggestedTopics from "../SuggestedTopics/SuggestedTopics";
import "./ResearchStatus.css";

/** Mensajes para los estados loading / empty / error, con reintento y temas sugeridos. */
export default function ResearchStatus({ status, query = "", error, suggestions = [], onRetry, onSelectTopic }) {
  if (status === RESEARCH_STATUS.LOADING) {
    return (
      <div className="research-status research-status--loading" role="status" aria-live="polite">
        <span className="research-status__pulse" aria-hidden="true" />
        Consultando referencias para «{query}»…
      </div>
    );
  }

  if (status === RESEARCH_STATUS.EMPTY) {
    return (
      <div className="research-status" role="status" aria-live="polite">
        <strong>No encontramos una respuesta para «{query}».</strong>
        <p>Prueba con otras palabras (por ejemplo, el nombre de un planeta o una galaxia) o elige uno de estos temas:</p>
        <SuggestedTopics topics={suggestions} onSelect={onSelectTopic} label="Temas sugeridos" compact />
      </div>
    );
  }

  if (status === RESEARCH_STATUS.ERROR) {
    return (
      <div className="research-status research-status--error" role="alert">
        <strong>No pudimos completar la consulta.</strong>
        <p>{error?.message ?? "Ocurrió un problema al consultar."} Revisa tu conexión e inténtalo otra vez.</p>
        <button type="button" className="research-status__retry" onClick={() => onRetry?.()}>↻ Reintentar</button>
        <SuggestedTopics topics={error?.suggestions ?? suggestions} onSelect={onSelectTopic} label="O explora" compact />
      </div>
    );
  }

  return null;
}
