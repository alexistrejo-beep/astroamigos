import { CAMPAIGN_TYPE_OPTIONS } from "../../data/fundraiserCampaigns";
import { STATUS_FILTERS } from "../../hooks/useTelescopeFundraiser";
import "./CampaignFilters.css";

/** Filtros: tipo de destinatario, estado de la colecta y búsqueda. */
export default function CampaignFilters({ filters, onType, onStatus, onSearch, resultCount }) {
  const types = [{ id: "all", icon: "✦", plural: "Todas" }, ...CAMPAIGN_TYPE_OPTIONS];
  return (
    <div className="campaign-filters">
      <label className="campaign-filters__search">
        <span aria-hidden="true">⌕</span>
        <input type="search" value={filters.search} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar escuela, nombre o ciudad…" aria-label="Buscar colectas" />
      </label>
      <div className="campaign-filters__row">
        <div className="campaign-filters__group" role="group" aria-label="Destinatario">
          {types.map((type) => (
            <button key={type.id} type="button" aria-pressed={filters.type === type.id} className={filters.type === type.id ? "is-active" : ""} onClick={() => onType(type.id)}>
              <span aria-hidden="true">{type.icon}</span> {type.plural}
            </button>
          ))}
        </div>
        <div className="campaign-filters__group" role="group" aria-label="Estado">
          {STATUS_FILTERS.map((status) => (
            <button key={status.id} type="button" aria-pressed={filters.status === status.id} className={filters.status === status.id ? "is-active" : ""} onClick={() => onStatus(status.id)}>
              {status.label}
            </button>
          ))}
        </div>
      </div>
      <p className="campaign-filters__count tabular-nums" aria-live="polite">{resultCount} colecta{resultCount === 1 ? "" : "s"}</p>
    </div>
  );
}
