import "./FundraiserStatus.css";

/**
 * Estados explícitos del módulo: loading | empty | no-results | error.
 */
export default function FundraiserStatus({ state, message, onRetry, onCreate, onResetExamples, onClearFilters }) {
  if (state === "loading") {
    return (
      <div className="fundraiser-status ui-state ui-state--loading" role="status" aria-live="polite">
        <span className="fundraiser-status__orbit" aria-hidden="true" />
        <p>Cargando colectas…</p>
        <div className="fundraiser-status__skeletons" aria-hidden="true"><i /><i /><i /></div>
      </div>
    );
  }
  if (state === "error") {
    return (
      <div className="fundraiser-status ui-state ui-state--error" role="alert">
        <p><strong>No pudimos cargar las colectas.</strong> {message}</p>
        {onRetry && <button type="button" onClick={onRetry}>Reintentar</button>}
      </div>
    );
  }
  if (state === "no-results") {
    return (
      <div className="fundraiser-status ui-state ui-state--empty" role="status">
        <p>Ninguna colecta coincide con esos filtros.</p>
        {onClearFilters && <button type="button" onClick={onClearFilters}>Ver todas</button>}
      </div>
    );
  }
  return (
    <div className="fundraiser-status ui-state ui-state--empty" role="status">
      <p><strong>Todavía no hay colectas.</strong> Crea la primera para una escuela o para un niño o niña que sueña con mirar el cielo.</p>
      <div className="fundraiser-status__actions">
        {onCreate && <button type="button" className="is-primary" onClick={onCreate}>Crear colecta</button>}
        {onResetExamples && <button type="button" onClick={onResetExamples}>Ver ejemplos</button>}
      </div>
    </div>
  );
}
