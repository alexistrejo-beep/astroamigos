import { formatInZone } from "../../utils/skyTimeEngine";
import { compassFromAzimuth, formatAngle, formatDec, formatMag, formatRa } from "../../utils/skyCoordinates";
import { altitudeHint, explainObject } from "../../utils/objectExplainer";
import { compassName } from "../../utils/skyNowEngine";
import "./SkyObserverHud.css";

const formatCoord = (value, pos, neg) => (Number.isFinite(Number(value)) ? `${Math.abs(Number(value)).toFixed(4)}° ${Number(value) >= 0 ? pos : neg}` : "—");

const KIND_LABEL = { star: "Estrella", planet: "Planeta", sun: "Sol", dso: "Cielo profundo", custom: "Catálogo propio" };

function ObjectCard({ title, object, isMarked, onToggleMark, onCenter, onRegister, kids }) {
  if (!object) {
    return (
      <article className="sky-hud__object sky-hud__object--empty">
        <h4>{title}</h4>
        <p>{title === "Bajo la mira" ? "Nada destacado en la mira. Mové el cielo o acercá el zoom." : "Tocá un objeto en el cielo para seleccionarlo."}</p>
      </article>
    );
  }
  return (
    <article className={`sky-hud__object${isMarked ? " is-marked" : ""}`}>
      <h4>{title}</h4>
      <strong>{object.code ? <span className="sky-hud__code tabular-nums">{object.code}</span> : null}{object.name}</strong>
      <span className="sky-hud__kind">{KIND_LABEL[object.kind] ?? object.kind}{object.category && object.kind !== "planet" ? ` · ${object.category}` : ""}{object.constellation ? ` · ${object.constellation}` : ""}</span>
      {(() => {
        const info = explainObject(object, { kids });
        return info ? (
          <div className={`sky-hud__explain${kids ? " is-kids" : ""}`}>
            <p className="sky-hud__where-to">🧭 {info.where}</p>
            <p>{info.what}</p>
            {info.tip && <p className="sky-hud__tip">💡 {info.tip}</p>}
          </div>
        ) : null;
      })()}
      <dl className="tabular-nums">
        <div><dt>Acimut</dt><dd>{formatAngle(object.az)} {compassFromAzimuth(object.az)}</dd></div>
        <div><dt>Altura</dt><dd>{formatAngle(object.alt)}{object.alt < 0 ? " (bajo el horizonte)" : ""}</dd></div>
        <div><dt>AR / Dec</dt><dd>{formatRa(object.ra)} · {formatDec(object.dec)}</dd></div>
        <div><dt>Magnitud</dt><dd>{formatMag(object.mag)}</dd></div>
      </dl>
      <div className="sky-hud__actions">
        <button type="button" className={isMarked ? "active" : ""} aria-pressed={isMarked} onClick={() => onToggleMark?.(object)}>
          {isMarked ? "★ Marcado" : "☆ Marcar"}
        </button>
        {onCenter && <button type="button" onClick={() => onCenter(object)}>Centrar</button>}
        {onRegister && <button type="button" onClick={() => onRegister(object)}>Registrar aquí</button>}
      </div>
    </article>
  );
}

/** Panel "Dónde estoy y qué estoy mirando". */
export default function SkyObserverHud({
  location, hemisphere, date, isLive, center, fov, skyPhase, visiblePlanets, underReticle, selected,
  isMarked, onToggleMark, onCenter, onRegister, nearConstellation, kidsEnabled = false, onKidsChange,
}) {
  const time = formatInZone(date, location?.timeZone);
  const latHemisphere = Number(location?.lat) >= 0 ? "Norte" : "Sur";
  const mismatch = hemisphere && hemisphere !== latHemisphere;

  return (
    <aside className="sky-hud" aria-label="Dónde estoy y qué estoy mirando">
      <section className="sky-hud__where">
        <h3>Dónde estoy</h3>
        <p className="sky-hud__place">{location?.name ?? "Sin ubicación"}</p>
        <dl className="tabular-nums">
          <div><dt>Latitud</dt><dd>{formatCoord(location?.lat, "N", "S")}</dd></div>
          <div><dt>Longitud</dt><dd>{formatCoord(location?.lon, "E", "O")}</dd></div>
          <div><dt>Hemisferio</dt><dd>{hemisphere}</dd></div>
          <div><dt>Zona</dt><dd>{location?.timeZone} · {time.offset}</dd></div>
          <div className="sky-hud__wide"><dt>Hora del cielo {isLive ? <span className="sky-hud__live">EN VIVO</span> : <span className="sky-hud__manual">SIMULADA</span>}</dt><dd><time dateTime={time.isoUtc}>{time.local}</time></dd></div>
          <div className="sky-hud__wide"><dt>Fase del cielo</dt><dd>{skyPhase?.label ?? "—"}</dd></div>
        </dl>
        {mismatch && <p className="sky-hud__note">Elegiste hemisferio {hemisphere}, pero la latitud es del {latHemisphere}. Las posiciones se calculan con la latitud real; el hemisferio orienta la vista inicial.</p>}
      </section>

      <section className="sky-hud__looking">
        <div className="sky-hud__looking-head">
          <h3>Qué estoy mirando</h3>
          {onKidsChange && (
            <button type="button" className={`sky-hud__kids${kidsEnabled ? " is-on" : ""}`} aria-pressed={kidsEnabled} onClick={() => onKidsChange(!kidsEnabled)}>
              🧒 Explicación para niños
            </button>
          )}
        </div>
        <p className="sky-hud__summary">
          {kidsEnabled ? "Estás mirando hacia el " : "Mirás hacia el "}<b>{compassName(center.az)}</b>, {altitudeHint(center.alt, kidsEnabled)}
          {nearConstellation ? <>{kidsEnabled ? ", cerca de las estrellas de " : ", cerca de "}<b>{nearConstellation.name}</b></> : null}.
        </p>
        <div className="sky-hud__compass">
          <span className="sky-hud__rose" style={{ "--heading": `${center.az}deg` }} aria-hidden="true"><i /></span>
          <div className="tabular-nums">
            <strong>{center.compass}</strong>
            <span>Az {formatAngle(center.az)} · Alt {formatAngle(center.alt)}</span>
            <span>Campo {formatAngle(fov, 0)}</span>
          </div>
        </div>
        <p className="sky-hud__planets">
          <b>Planetas visibles:</b> {visiblePlanets?.length ? visiblePlanets.map((item) => `${item.name} (${item.compass})`).join(", ") : "ninguno por ahora"}
        </p>
        <ObjectCard kids={kidsEnabled} title="Bajo la mira" object={underReticle} isMarked={isMarked?.(underReticle?.key)} onToggleMark={onToggleMark} onRegister={onRegister} />
        <ObjectCard kids={kidsEnabled} title="Seleccionado" object={selected} isMarked={isMarked?.(selected?.key)} onToggleMark={onToggleMark} onCenter={onCenter} />
        <p className="visually-hidden" aria-live="polite">{underReticle ? `En la mira: ${underReticle.name}` : ""}</p>
      </section>
    </aside>
  );
}
