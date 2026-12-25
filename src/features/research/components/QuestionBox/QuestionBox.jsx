import "./QuestionBox.css";

/** Caja de pregunta con lupita. Busca en vivo al escribir y de inmediato al enviar. */
const FILTERS = ["Todas", "Objetos", "Galaxias", "Vida", "Observación"];

export default function QuestionBox({ query = "", onQueryChange, onSubmit, onClear, loading = false, filter = "Todas", onFilter }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    if (query.trim()) onSubmit?.();
  };

  return (
    <form className="question-box" onSubmit={handleSubmit} role="search">
      <label htmlFor="research-query">Consultar astronomía</label>
      <div className={`question-box__field${loading ? " is-loading" : ""}`}>
        <span className="question-box__orbit" aria-hidden="true" />
        <input
          id="research-query"
          type="search"
          value={query}
          maxLength={200}
          autoComplete="off"
          onChange={(event) => onQueryChange?.(event.target.value)}
          placeholder="Ej.: ¿Qué son los agujeros negros?"
        />
        {query && (
          <button type="button" className="question-box__clear" onClick={() => onClear?.()} aria-label="Borrar pregunta" title="Borrar">
            ×
          </button>
        )}
        <button type="submit" className="question-box__submit" aria-label="Buscar" title="Buscar" disabled={!query.trim()}>
          <span aria-hidden="true">⌕</span>
        </button>
      </div>
      <div className="question-box__filters" role="group" aria-label="Filtros temáticos">
        {FILTERS.map((item) => (
          <button type="button" key={item} className={filter === item ? "is-active" : ""} aria-pressed={filter === item} onClick={() => onFilter?.(item)}>{item}</button>
        ))}
      </div>
      <p className="question-box__hint">Respuesta curada por AstroAmigos + artículos de Wikipedia en español.</p>
    </form>
  );
}
