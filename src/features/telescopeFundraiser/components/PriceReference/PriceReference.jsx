import { CATALOG_CURRENCY, findCatalogModel } from "../../data/telescopeCatalog";
import { formatMoney } from "../../utils/money";
import "./PriceReference.css";

const formatDate = (iso) => {
  const date = new Date(`${String(iso).slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" });
};

/**
 * De dónde salió la meta: tienda y precio de referencia, más el resto de tiendas para comparar.
 * Solo se muestra si la colecta usa un telescopio del catálogo o guarda `priceSource`.
 */
export default function PriceReference({ campaign }) {
  const source = campaign?.priceSource;
  const model = findCatalogModel(campaign?.modelId);
  if (!source && !model) return null;

  const others = (model?.offers ?? []).filter((offer) => offer.id !== source?.offerId);

  return (
    <section className="price-ref" aria-label="Precio de referencia del telescopio">
      <h3>Precio de referencia</h3>
      {source ? (
        <p className="price-ref__main">
          La meta se fijó con el precio de <strong>{source.store}</strong>:{" "}
          <span className="tabular-nums">{formatMoney(source.price, CATALOG_CURRENCY)}</span>
          {source.margin > 0 && <> + {source.margin} % para envío e imprevistos</>}
          {source.seenAt && <small> · relevado el {formatDate(source.seenAt)}</small>}
          {source.url && <> · <a href={source.url} target="_blank" rel="noopener noreferrer">ver en la tienda ↗</a></>}
        </p>
      ) : (
        <p className="price-ref__main">Telescopio del catálogo con precios de tiendas.</p>
      )}
      {others.length > 0 && (
        <details className="price-ref__compare">
          <summary>Comparar en otras tiendas ({others.length})</summary>
          <ul>
            {others.map((offer) => (
              <li key={offer.id}>
                <span>{offer.store}</span>
                <strong className="tabular-nums">{formatMoney(offer.price, CATALOG_CURRENCY)}</strong>
                {offer.url && <a href={offer.url} target="_blank" rel="noopener noreferrer" aria-label={`Ver en ${offer.store} (abre otra pestaña)`}>↗</a>}
              </li>
            ))}
          </ul>
        </details>
      )}
      <p className="price-ref__disclaimer">Los precios cambian seguido: confirmá el valor final en la tienda antes de comprar.</p>
    </section>
  );
}
