import { getSkyObject } from "../../data/skyObjects";
import SkyObjectGlyph from "../SkyObjectGlyph/SkyObjectGlyph";
import "./Logbook.css";

const dateFmt = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" });

/** Bitácora del astrónomo/a: objetos identificados, fecha del primer avistamiento y veces observado. */
export default function Logbook({ book, nickname, onOpen, onReset }) {
  const entries = [...book.entries].reverse();

  return (
    <section className="logbook" aria-label={`Bitácora de ${nickname}`}>
      <header className="logbook__header">
        <h2>Bitácora de {nickname}</h2>
        <span className="mono">{String(entries.length).padStart(2, "0")} REGISTROS</span>
      </header>

      {entries.length === 0 ? (
        <div className="logbook__empty">
          <strong>Tu bitácora está vacía</strong>
          <span>Identifica tu primer objeto para empezar a llenarla.</span>
        </div>
      ) : (
        <ol className="logbook__list">
          {entries.map((e) => {
            const obj = getSkyObject(e.objectId);
            if (!obj) return null;
            return (
              <li key={e.objectId}>
                <button type="button" onClick={() => onOpen(obj)} title={`Ver ${obj.name} en el cielo`}>
                  <SkyObjectGlyph glyph={obj.glyph} color={obj.color} size={30} />
                  <span className="logbook__name">{obj.name}<small>{obj.category}</small></span>
                  <span className="logbook__meta mono">{dateFmt.format(new Date(e.firstSeenAt))}<small>×{e.sightings}</small></span>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {entries.length > 0 && (
        <button type="button" className="logbook__reset" onClick={() => { if (window.confirm("¿Borrar la bitácora y los puntos de este personaje?")) onReset(); }}>
          Reiniciar bitácora
        </button>
      )}
    </section>
  );
}
