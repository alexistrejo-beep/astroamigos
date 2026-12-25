import { useCallback, useState } from "react";
import CampaignCard from "../../components/CampaignCard/CampaignCard";
import CampaignDetail from "../../components/CampaignDetail/CampaignDetail";
import CampaignFilters from "../../components/CampaignFilters/CampaignFilters";
import CreateCampaignModal from "../../components/CreateCampaignModal/CreateCampaignModal";
import FundraiserStatus from "../../components/FundraiserStatus/FundraiserStatus";
import { useTelescopeFundraiser } from "../../hooks/useTelescopeFundraiser";
import { formatMoney } from "../../utils/money";
import FundraiserErrorBoundary from "../../components/FundraiserErrorBoundary/FundraiserErrorBoundary";
import "./FundraiserPage.css";

/** Página principal: Colectas de Telescopios para Escuelas y Niños. */
function FundraiserPageContent() {
  const fundraiser = useTelescopeFundraiser();
  const [modalOpen, setModalOpen] = useState(false);
  const [isKids, setIsKids] = useState(false);
  const { status, error, mode, syncNotice, filtered, isEmpty, selected, totals, filters } = fundraiser;

  const openModal = useCallback(() => setModalOpen(true), []);
  const closeModal = useCallback(() => setModalOpen(false), []);
  const clearFilters = () => {
    fundraiser.setTypeFilter("all");
    fundraiser.setStatusFilter("all");
    fundraiser.setSearch("");
  };
  const raisedList = Object.entries(totals.raisedByCurrency).filter(([, amount]) => amount > 0);

  return (
    <section className={`fundraiser-page${isKids ? " is-kids" : ""}`}>
      <header className="fundraiser-page__header">
        <p className="eyebrow">Telescopios solidarios</p>
        <h1>Colectas de telescopios</h1>
        <p className="fundraiser-page__intro">
          {isKids
            ? "Cuando muchas personas ayudan un poquito, una escuela o un chico o chica puede tener su propio telescopio. ¡Mira cómo el dibujo se vuelve real con cada aporte!"
            : "Reunimos fondos en nuestra cuenta de Mercado Pago para comprar telescopios y entregarlos a quienes corresponda: escuelas y niñas o niños particulares que desean mirar las estrellas con telescopio propio y no pueden costearlo."}
        </p>
        <blockquote className="fundraiser-page__quote">
          “En algún lugar, algo increíble está esperando ser conocido.” — Carl Sagan
        </blockquote>
        <p className="fundraiser-page__perspective">Mirar el cielo fomenta la curiosidad, una perspectiva humilde ante el universo y el carácter de quien pregunta y aprende.</p>
        <div className="fundraiser-page__toolbar">
          <button type="button" className="fundraiser-page__create" onClick={openModal} disabled={status === "loading"}>＋ Crear colecta</button>
          <div className="fundraiser-page__kids" role="group" aria-label="Tipo de explicación">
            <button type="button" aria-pressed={!isKids} className={!isKids ? "is-active" : ""} onClick={() => setIsKids(false)}>Explicación completa</button>
            <button type="button" aria-pressed={isKids} className={isKids ? "is-active" : ""} onClick={() => setIsKids(true)}>Explicación para niños</button>
          </div>
        </div>
        <p className="fundraiser-page__safety" role="note">
          <strong>Fin solidario y transparencia:</strong> los aportes se realizan fuera de AstroAmigos, en la cuenta Mercado Pago configurada por la organización. Esta aplicación no cobra ni procesa pagos ni recibe datos bancarios o de tarjetas.
        </p>
      </header>

      {status === "ready" && !isEmpty && (
        <dl className="fundraiser-page__totals">
          <div><dt>Colectas</dt><dd className="tabular-nums">{totals.campaigns}</dd></div>
          <div><dt>Metas cumplidas</dt><dd className="tabular-nums">{totals.completed}</dd></div>
          <div><dt>Escuelas · Niños</dt><dd className="tabular-nums">{totals.schools} · {totals.children}</dd></div>
          <div><dt>Reunido</dt><dd className="tabular-nums">{raisedList.length ? raisedList.map(([currency, amount]) => formatMoney(amount, currency)).join(" + ") : "—"}</dd></div>
        </dl>
      )}

      <p className={`fundraiser-page__sync${mode === "firebase" ? " is-cloud" : ""}`}>
        <span aria-hidden="true">{mode === "firebase" ? "☁" : "💾"}</span>
        {mode === "firebase" ? "Sincronizado con Firebase: todas las personas ven las mismas colectas." : "Guardado en este navegador. Listo para sincronizar con Firebase o un backend."}
        {syncNotice && <em> {syncNotice}</em>}
      </p>

      {error && status !== "error" && (
        <div className="ui-state ui-state--error fundraiser-page__alert" role="alert">
          <p>{error}</p>
          <button type="button" onClick={fundraiser.clearError}>Entendido</button>
        </div>
      )}

      {status === "loading" && <FundraiserStatus state="loading" />}
      {status === "error" && <FundraiserStatus state="error" message={error} onRetry={fundraiser.retry} />}
      {status === "ready" && isEmpty && <FundraiserStatus state="empty" onCreate={openModal} onResetExamples={fundraiser.resetExamples} />}

      {status === "ready" && !isEmpty && (
        <div className="fundraiser-page__layout">
          <aside className="fundraiser-page__list" aria-label="Lista de colectas">
            <CampaignFilters filters={filters} onType={fundraiser.setTypeFilter} onStatus={fundraiser.setStatusFilter} onSearch={fundraiser.setSearch} resultCount={filtered.length} />
            {filtered.length === 0 ? (
              <FundraiserStatus state="no-results" onClearFilters={clearFilters} />
            ) : (
              <div className="fundraiser-page__cards">
                {filtered.map((campaign) => (
                  <CampaignCard key={campaign.id} campaign={campaign} selected={selected?.id === campaign.id} onSelect={fundraiser.select} isKids={isKids} />
                ))}
              </div>
            )}
            <button type="button" className="fundraiser-page__reset" onClick={fundraiser.resetExamples}>Restaurar colectas de ejemplo</button>
          </aside>

          <div className="fundraiser-page__detail">
            {selected ? (
              <CampaignDetail campaign={selected} onDonate={fundraiser.donate} onRemove={fundraiser.remove} isKids={isKids} />
            ) : (
              <FundraiserStatus state="no-results" onClearFilters={clearFilters} />
            )}
          </div>
        </div>
      )}

      <CreateCampaignModal open={modalOpen} onClose={closeModal} onCreate={fundraiser.createCampaign} />
    </section>
  );
}

export default function FundraiserPage() {
  return (
    <FundraiserErrorBoundary>
      <FundraiserPageContent />
    </FundraiserErrorBoundary>
  );
}
