import "./SuggestedTopics.css";

/** Chips de preguntas sugeridas. `topics`: [{ id, title, question }] */
export default function SuggestedTopics({ topics = [], onSelect, label = "Preguntas sugeridas", compact = false }) {
  const items = (Array.isArray(topics) ? topics : []).filter((topic) => topic?.question);
  if (!items.length) return null;

  return (
    <div className={`suggested-topics${compact ? " suggested-topics--compact" : ""}`} aria-label={label} role="group">
      {compact && <span className="suggested-topics__label">{label}:</span>}
      {items.map((topic) => (
        <button key={topic.id ?? topic.question} type="button" onClick={() => onSelect?.(topic.question)}>
          {topic.question}
        </button>
      ))}
    </div>
  );
}
