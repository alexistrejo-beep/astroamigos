import { useMemo, useState } from "react";
import CatalogObjectForm from "../CatalogObjectForm/CatalogObjectForm";
import { formatInZone } from "../../utils/skyTimeEngine";
import { formatAngle, formatDec, formatMag, formatRa } from "../../utils/skyCoordinates";
import "./MessierCatalogPanel.css";

const ORIGINS = [
  { id: "all", label: "Todos" }, { id: "base", label: "Referencia (Messier / NGC)" },
  { id: "estrella", label: "Estrellas destacadas" }, { id: "propio", label: "Mi catálogo (AA)" },
];

/**
 * Catálogo interno tipo Messier: filtra, inspecciona, enfoca y marca objetos
 * de referencia y propios; incluye el registro de objetos nuevos.
 */
export default function MessierCatalogPanel({
  catalog, objectsByKey, isMarked, onToggleMark, onFocus, formOpen, onFormOpen, formSeed, onAdd, onUseReticle, date, location,
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [origin, setOrigin] = useState("all");
  const [onlyVisible, setOnlyVisible] = useState(false);
  const [inspected, setInspected] = useState(null);

  const rows = useMemo(() => {
    const text = query.trim().toLowerCase();
    return (catalog?.entries ?? [])
      .map((entry) => ({ entry, live: objectsByKey?.get(entry.key) ?? null }))
      .filter(({ entry, live }) =>
        (origin === "all" || entry.origin === origin) &&
        (category === "all" || entry.category === category) &&
        (!onlyVisible || (live?.alt ?? -90) > 0) &&
        (!text || `${entry.code} ${entry.name} ${entry.constellation ?? ""}`.toLowerCase().includes(text)));
  }, [catalog?.entries, objectsByKey, query, category, origin, onlyVisible]);

  const listState = catalog?.status === "loading" ? "loading" : rows.length ? "success" : "empty";

  return (
    <section className="messier-panel" aria-label="Catálogo tipo Messier">
      <header className="messier-panel__header">
        <div>
          <p className="eyebrow">Catálogo interno tipo Messier</p>
          <h3>Objetos de referencia y tus hallazgos</h3>
        </div>
        <button type="button" className="messier-panel__new" onClick={() => onFormOpen?.(!formOpen)} aria-expanded={formOpen}>
          {formOpen ? "Cerrar registro" : `＋ Registrar objeto nuevo (${catalog?.nextCode})`}
        </button>
      </header>

      {catalog?.status === "error" && <p className="ui-state ui-state--error" role="alert">{catalog.error}</p>}
      {catalog?.notice && <p className="ui-state ui-state--empty">{catalog.notice}</p>}

      {formOpen && (
        <CatalogObjectForm
          seed={formSeed}
          nextCode={catalog?.nextCode}
          categories={catalog?.categories ?? []}
          date={date}
          location={location}
          onSubmit={onAdd}
          onCancel={() => onFormOpen?.(false)}
          onUseReticle={onUseReticle}
        />
      )}

      <div className="messier-panel__filters">
        <label>Buscar<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="M42, Omega, AA-01…" /></label>
        <label>Categoría
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">Todas</option>
            {(catalog?.categories ?? []).map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>Origen
          <select value={origin} onChange={(event) => setOrigin(event.target.value)}>
            {ORIGINS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label className="messier-panel__check">
          <input type="checkbox" checked={onlyVisible} onChange={(event) => setOnlyVisible(event.target.checked)} /> Sólo sobre el horizonte
        </label>
      </div>

      <p className="messier-panel__count tabular-nums" role="status">
        {listState === "loading" ? "Cargando catálogo…" : `${rows.length} objeto${rows.length === 1 ? "" : "s"} · ${catalog?.customItems?.length ?? 0} propio${catalog?.customItems?.length === 1 ? "" : "s"}`}
      </p>

      {listState === "empty" && <p className="ui-state ui-state--empty">No hay objetos con esos filtros. Probá otra categoría o registrá un hallazgo nuevo.</p>}

      {listState === "success" && (
        <ul className="messier-panel__list">
          {rows.map(({ entry, live }) => {
            const marked = isMarked?.(entry.key);
            const open = inspected === entry.key;
            const observed = entry.observedAt ? formatInZone(entry.observedAt, entry.timeZone) : null;
            return (
              <li key={entry.key} className={`${entry.origin === "propio" ? "is-custom" : ""}${marked ? " is-marked" : ""}`}>
                <button type="button" className="messier-panel__row" aria-expanded={open} onClick={() => setInspected(open ? null : entry.key)}>
                  <span className="messier-panel__code tabular-nums">{entry.code}</span>
                  <span className="messier-panel__name">{marked && <span aria-label="marcado">★ </span>}{entry.name}<small>{entry.category}{entry.constellation ? ` · ${entry.constellation}` : ""}</small></span>
                  <span className="messier-panel__pos tabular-nums">
                    {live ? <>{formatAngle(live.alt, 0)} <small>{live.alt > 0 ? live.compass : "oculto"}</small></> : "—"}
                  </span>
                </button>
                {open && (
                  <div className="messier-panel__detail">
                    <dl className="tabular-nums">
                      <div><dt>AR / Dec (J2000)</dt><dd>{formatRa(entry.ra)} · {formatDec(entry.dec)}</dd></div>
                      <div><dt>Magnitud</dt><dd>{formatMag(entry.mag)}</dd></div>
                      <div><dt>Ahora</dt><dd>{live ? `Az ${formatAngle(live.az)} ${live.compass} · Alt ${formatAngle(live.alt)}` : "Sin posición"}</dd></div>
                      {observed && <div><dt>Observado</dt><dd><time dateTime={entry.observedAt}>{observed.local}</time> · {entry.locationName} · Az {formatAngle(entry.az)} {entry.compass} / Alt {formatAngle(entry.alt)}</dd></div>}
                    </dl>
                    {entry.note && <p>{entry.note}</p>}
                    <div className="messier-panel__actions">
                      <button type="button" disabled={!live} onClick={() => onFocus?.(entry.key)}>Enfocar en el cielo</button>
                      <button type="button" disabled={!live} className={marked ? "active" : ""} aria-pressed={marked} onClick={() => live && onToggleMark?.(live)}>{marked ? "★ Marcado" : "☆ Marcar"}</button>
                      {entry.origin === "propio" && (
                        <button type="button" className="danger" onClick={() => { if (window.confirm(`¿Quitar ${entry.code} de tu catálogo?`)) catalog?.removeObject(entry.code); }}>Quitar del catálogo</button>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
