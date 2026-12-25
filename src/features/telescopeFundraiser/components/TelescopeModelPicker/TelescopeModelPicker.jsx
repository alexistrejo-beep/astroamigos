import { useId, useMemo, useState } from "react";
import { BUDGET_FILTERS, CATALOG_CURRENCY, PRICE_MARGINS, STORE_KINDS, goalWithMargin, lowestPrice, recommendedOffer } from "../../data/telescopeCatalog";
import { useTelescopeCatalog } from "../../hooks/useTelescopeCatalog";
import { formatMoney } from "../../utils/money";
import TelescopeArt from "../TelescopeArt/TelescopeArt";
import "./TelescopeModelPicker.css";

const KIND_LABEL = Object.fromEntries(Object.values(STORE_KINDS).map((kind) => [kind.id, kind.label]));
const formatDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });

/** Arma la meta y la referencia de precio a partir de lo elegido. */
export function buildPriceSelection(model, offerId, margin, seenAt) {
  if (!model) return null;
  const offer = model.offers.find((item) => item.id === offerId) ?? recommendedOffer(model);
  if (!offer) return null;
  return {
    modelId: model.id,
    goal: goalWithMargin(offer.price, margin),
    currency: CATALOG_CURRENCY,
    priceSource: { modelId: model.id, offerId: offer.id, store: offer.store, kind: offer.kind, price: offer.price, url: offer.url, seenAt, margin },
  };
}

/**
 * Selector de telescopios reales con precios de referencia de tiendas.
 * `value` = { modelId, offerId, margin }; `onChange(value, selection)` con la meta calculada.
 */
export default function TelescopeModelPicker({ value, onChange, error }) {
  const catalog = useTelescopeCatalog();
  const [budget, setBudget] = useState("all");
  const uid = useId();
  const { modelId = "", offerId = "", margin = 0 } = value ?? {};
  const selectedModel = catalog.getModel(modelId);
  const activeOffer = selectedModel ? selectedModel.offers.find((offer) => offer.id === offerId) ?? recommendedOffer(selectedModel) : null;

  const range = BUDGET_FILTERS.find((item) => item.id === budget) ?? BUDGET_FILTERS[0];
  const visible = useMemo(
    () => catalog.models.filter((model) => {
      const price = recommendedOffer(model)?.price ?? lowestPrice(model);
      return price >= range.min && price < range.max;
    }),
    [catalog.models, range],
  );

  const emit = (next) => {
    const model = catalog.getModel(next.modelId);
    onChange(next, buildPriceSelection(model, next.offerId, next.margin, catalog.seenAt));
  };
  const pickModel = (model) => emit({ modelId: model.id, offerId: recommendedOffer(model)?.id ?? "", margin });

  return (
    <div className={`tmp${error ? " has-error" : ""}`}>
      <div className="tmp__head">
        <div className="tmp__budget" role="group" aria-label="Filtrar por presupuesto">
          {BUDGET_FILTERS.map((item) => (
            <button key={item.id} type="button" aria-pressed={budget === item.id} className={budget === item.id ? "is-active" : ""} onClick={() => setBudget(item.id)}>{item.label}</button>
          ))}
        </div>
        <p className="tmp__seen">
          {catalog.status === "loading" ? (
            <><span className="tmp__spinner" aria-hidden="true" /> Actualizando precios…</>
          ) : (
            <>Precios {catalog.source === "reference" ? "de referencia relevados" : "actualizados"} el {formatDate(catalog.seenAt)} · pueden cambiar</>
          )}
          {catalog.canRefresh && catalog.status !== "loading" && <button type="button" onClick={catalog.refresh}>Actualizar</button>}
        </p>
        {catalog.notice && <p className="tmp__notice" role="status">{catalog.notice}</p>}
      </div>

      {visible.length === 0 ? (
        <p className="tmp__empty ui-state ui-state--empty" role="status">No hay modelos en ese rango de precios.</p>
      ) : (
        <div className="tmp__models" role="radiogroup" aria-label="Modelo de telescopio" aria-invalid={Boolean(error) || undefined} aria-describedby={error ? `${uid}-err` : undefined}>
          {visible.map((model) => {
            const selected = model.id === modelId;
            const reference = recommendedOffer(model);
            return (
              <button
                key={model.id}
                type="button"
                role="radio"
                aria-checked={selected}
                name="modelId"
                className={`tmp__model${selected ? " is-selected" : ""}`}
                onClick={() => pickModel(model)}
              >
                <span className="tmp__art" aria-hidden="true"><TelescopeArt art={model.art} variant={selected ? "color" : "sketch"} /></span>
                <span className="tmp__info">
                  <small className="tmp__brand">{model.brand}</small>
                  <strong>{model.name}</strong>
                  <span className="tmp__specs">
                    {model.specs.aperture} mm{model.specs.focal ? ` · f ${model.specs.focal} mm` : ""} · {model.specs.mount}
                  </span>
                  <span className="tmp__level">{model.level}</span>
                </span>
                <span className="tmp__price tabular-nums">
                  <small>desde</small>
                  {formatMoney(lowestPrice(model), CATALOG_CURRENCY)}
                  <small>{model.offers.length} tienda{model.offers.length === 1 ? "" : "s"} · ref. {formatMoney(reference.price, CATALOG_CURRENCY)}</small>
                </span>
              </button>
            );
          })}
        </div>
      )}
      {error && <small className="tmp__error" id={`${uid}-err`}>{error}</small>}

      {selectedModel && activeOffer && (
        <section className="tmp__offers" aria-label={`Precios de ${selectedModel.name}`}>
          <p className="tmp__uses">{selectedModel.uses}</p>
          <fieldset>
            <legend>¿Con qué precio fijamos la meta?</legend>
            {selectedModel.offers.map((offer) => (
              <label key={offer.id} className={`tmp__offer${offer.id === activeOffer.id ? " is-active" : ""}`}>
                <input type="radio" name={`${uid}-offer`} value={offer.id} checked={offer.id === activeOffer.id} onChange={() => emit({ modelId, offerId: offer.id, margin })} />
                <span className="tmp__store">
                  <strong>{offer.store}</strong>
                  <small>{KIND_LABEL[offer.kind] ?? "Tienda"}{offer.recommended ? " · sugerido" : ""}</small>
                  {offer.note && <small className="tmp__note">{offer.note}</small>}
                </span>
                <span className="tmp__amount tabular-nums">{formatMoney(offer.price, CATALOG_CURRENCY)}</span>
                {offer.url && <a href={offer.url} target="_blank" rel="noopener noreferrer" className="tmp__link" aria-label={`Ver ${selectedModel.name} en ${offer.store} (abre otra pestaña)`}>Ver ↗</a>}
              </label>
            ))}
          </fieldset>
          <div className="tmp__margins" role="group" aria-label="Margen sobre el precio">
            {PRICE_MARGINS.map((item) => (
              <button key={item.value} type="button" aria-pressed={margin === item.value} className={margin === item.value ? "is-active" : ""} onClick={() => emit({ modelId, offerId: activeOffer.id, margin: item.value })}>{item.label}</button>
            ))}
          </div>
          <p className="tmp__goal" aria-live="polite">
            Meta de la colecta: <strong className="tabular-nums">{formatMoney(goalWithMargin(activeOffer.price, margin), CATALOG_CURRENCY)}</strong>
            <small>Se completa la imagen del {selectedModel.name} al llegar a este monto. Puedes ajustarla a mano.</small>
          </p>
        </section>
      )}
    </div>
  );
}
