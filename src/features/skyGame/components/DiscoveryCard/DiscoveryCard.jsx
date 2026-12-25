import { useEffect, useRef } from "react";
import { getBadge } from "../../data/badges";
import { getSkyObject } from "../../data/skyObjects";
import AstronomerAvatar from "../AstronomerAvatar/AstronomerAvatar";
import { BadgeMedal } from "../BadgeShelf/BadgeShelf";
import SkyObjectGlyph from "../SkyObjectGlyph/SkyObjectGlyph";
import "./DiscoveryCard.css";

const HEADLINES = {
  mission: "¡Misión cumplida!",
  progress: "¡Objetivo de la ronda encontrado!",
  other: "¡Buen hallazgo!",
  free: "Objeto identificado",
};

/** Ficha educativa: qué es, pista visual, dato curioso, ficha técnica, insignias y registro en la bitácora. */
export default function DiscoveryCard({ discovery, astronomer, nickname, onClose }) {
  const closeRef = useRef(null);
  const obj = getSkyObject(discovery.objectId);
  const pendingNames = discovery.pendingIds.map((id) => getSkyObject(id)?.name).filter(Boolean);

  useEffect(() => { closeRef.current?.focus({ preventScroll: true }); }, [discovery.objectId]);

  if (!obj) return null;

  return (
    <div className="discovery" role="dialog" aria-modal="true" aria-labelledby="discovery-title">
      <article className="discovery__card">
        <header className="discovery__header">
          <div className="discovery__glyph"><SkyObjectGlyph glyph={obj.glyph} color={obj.color} size={86} /></div>
          <div>
            <p className={`discovery__outcome discovery__outcome--${discovery.outcome}`}>
              {HEADLINES[discovery.outcome]} {discovery.points > 0 && <span className="mono">+{discovery.points} PTS</span>}
            </p>
            <h2 id="discovery-title">{obj.name}</h2>
            <span className="discovery__chip mono">{obj.category.toUpperCase()}</span>
          </div>
        </header>

        {discovery.outcome === "progress" && (
          <p className="discovery__notice discovery__notice--ok">
            Ronda «{discovery.missionTitle}»: {discovery.progress.found} de {discovery.progress.total}. Te falta: {pendingNames.join(", ")}.
          </p>
        )}
        {discovery.outcome === "other" && pendingNames.length > 0 && (
          <p className="discovery__notice">No es lo que pide la misión ({pendingNames.join(", ")}), pero queda en tu bitácora. ¡Sigue buscando!</p>
        )}

        {discovery.newBadges.length > 0 && (
          <div className="discovery__badges" role="status">
            {discovery.newBadges.map((id) => {
              const b = getBadge(id);
              return (
                <div key={id} className="discovery__badge">
                  <BadgeMedal badge={b} size={40} />
                  <span><small className="mono">NUEVA INSIGNIA</small><b>{b.name}</b></span>
                </div>
              );
            })}
          </div>
        )}

        <section className="discovery__section">
          <h3>¿Qué es?</h3>
          <p>{obj.what}</p>
        </section>
        <section className="discovery__section">
          <h3>Cómo reconocerlo</h3>
          <p>{obj.clue}</p>
        </section>
        <section className="discovery__section discovery__fact">
          <h3>Dato curioso</h3>
          <p>{obj.fact}</p>
        </section>

        <table className="discovery__data mono">
          <tbody>
            {obj.data.map(([k, v]) => (
              <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>
            ))}
          </tbody>
        </table>

        <div className="discovery__sources">
          <span>Fuentes para profundizar:</span>
          {obj.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a>)}
        </div>

        <div className="discovery__log">
          <AstronomerAvatar astronomer={astronomer} size={44} />
          <p>
            {discovery.isNew ? "Nuevo registro en la bitácora de " : "Ya estaba en la bitácora de "}
            <b>{nickname}</b> · <span>{astronomer.title}</span>
          </p>
          <button ref={closeRef} type="button" onClick={onClose}>
            {discovery.outcome === "mission" ? "Siguiente misión" : "Seguir explorando"}
          </button>
        </div>
        <p className="discovery__disclaimer">La posición en este cielo es ilustrativa; los datos del objeto son reales.</p>
      </article>
    </div>
  );
}
