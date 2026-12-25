import { formatInZone, getSkyState, observationWindow } from "../../utils/skyTimeEngine";
import { compassName, formatDuration, formatShortLocal, minutesUntil, relativeText } from "../../utils/skyNowEngine";
import { formatAngle, formatMag } from "../../utils/skyCoordinates";
import "./RightNowSkyPanel.css";

const formatCoord = (value, pos, neg) => `${Math.abs(value).toFixed(2)}° ${value >= 0 ? pos : neg}`;
const PHASE_TONE = { day: "day", civil: "twilight", nautical: "twilight", astro: "twilight", night: "night" };

function ObjectList({ items, empty, showMag = true }) {
  if (!items?.length) return <p className="right-now__empty">{empty}</p>;
  return (
    <ul className="right-now__list tabular-nums">
      {items.map((item) => (
        <li key={item.key ?? item.name}>
          <b>{item.code && item.kind === "dso" ? `${item.code} · ` : ""}{item.name}</b>
          <span>{compassName(item.az)} · alt {formatAngle(item.alt, 0)}{showMag && Number.isFinite(item.mag) ? ` · mag ${formatMag(item.mag)}` : ""}</span>
        </li>
      ))}
    </ul>
  );
}

export default function RightNowSkyPanel({ now, clock, location, hemisphere, snapshot, status, error, onRefresh, kidsEnabled = false }) {
  // "clock" late cada segundo; si no llega, se usa la marca del último snapshot.
  const instant = clock ?? now;
  const time = formatInZone(instant, location.timeZone);
  const snapshotTime = formatInZone(now, location.timeZone);
  const sky = snapshot?.sky ?? null;
  const tz = location.timeZone;
  // Con efemérides, el estado sale de la altura real del Sol; si no, de la hora local (aproximado).
  const skyState = sky?.phase?.label ?? getSkyState(time.hour);
  const fallbackWindow = observationWindow(instant, tz);
  const win = sky?.window;
  const tone = PHASE_TONE[sky?.phase?.id] ?? "twilight";

  return (
    <section className="right-now">
      <header>
        <div><p className="eyebrow">Qué hay en estos momentos</p><h2>Mi cielo ahora</h2></div>
        <button type="button" onClick={onRefresh}>Actualizar ahora</button>
      </header>
      <div className={`right-now__status right-now__status--${status}`} role={status === "error" ? "alert" : "status"}>
        {status === "loading" && "Actualizando cielo…"}
        {status === "error" && error}
        {status === "empty" && "No hay datos disponibles para esta ubicación."}
        {status === "success" && snapshot?.skyError && `Cálculo aproximado: ${snapshot.skyError}`}
      </div>
      <div className={`right-now__clock right-now__clock--${tone}`}>
        <strong>{time.local}</strong>
        <span>{time.offset} · {tz}</span>
        <b>Estado: {skyState}</b>
        <dl className="right-now__meta tabular-nums">
          <div><dt>UTC (ISO 8601)</dt><dd><time dateTime={time.isoUtc}>{time.isoUtc.replace(/\.\d{3}Z$/, "Z")}</time></dd></div>
          <div><dt>Coordenadas</dt><dd>{formatCoord(location.lat, "N", "S")} · {formatCoord(location.lon, "E", "O")}</dd></div>
          <div><dt>Hemisferio</dt><dd>{hemisphere}</dd></div>
          <div><dt>Datos del cielo</dt><dd>actualizados {snapshotTime.local.split(", ").pop()}</dd></div>
        </dl>
      </div>
      {status === "success" && snapshot && (
        <div className="right-now__grid">
          <article className="right-now__card">
            <h3><span aria-hidden="true">☀️</span> Estado solar y cielo</h3>
            <p>{skyState} en {location.name}.</p>
            {sky && (
              <dl className="right-now__facts tabular-nums">
                <div><dt>Altura del Sol</dt><dd>{formatAngle(sky.sunAlt)}</dd></div>
                <div><dt>Puesta del Sol</dt><dd>{formatShortLocal(sky.timeline.sunset, tz)}</dd></div>
                <div><dt>Noche cerrada</dt><dd>{formatShortLocal(sky.timeline.dusk, tz)}</dd></div>
                <div><dt>Salida del Sol</dt><dd>{formatShortLocal(sky.timeline.sunrise, tz)}</dd></div>
              </dl>
            )}
          </article>

          <article className={`right-now__card${win?.isNow ? " is-open" : ""}`}>
            <h3><span aria-hidden="true">🕰️</span> Ventana de observación</h3>
            {win?.start ? (
              <>
                <p className="right-now__window tabular-nums">
                  {win.isNow ? <b className="right-now__badge">Abierta ahora</b> : <b className="right-now__badge right-now__badge--soon">{relativeText(minutesUntil(win.start, instant))}</b>}
                  {formatShortLocal(win.start, tz)} → {formatShortLocal(win.end, tz)}
                </p>
                <p className="tabular-nums">Cielo oscuro durante {formatDuration(win.isNow ? minutesUntil(win.end, instant) : win.durationMin)}{win.isNow ? " más" : ""} (Sol a más de 18° bajo el horizonte).</p>
                {win.note && <p className="right-now__hint">{win.note}</p>}
              </>
            ) : (
              <p>{win?.note || `${fallbackWindow.start}. Fin orientativo: ${fallbackWindow.end}.`}</p>
            )}
          </article>

          <article className="right-now__card">
            <h3><span aria-hidden="true">🪐</span> Planetas visibles</h3>
            {sky ? (
              <>
                <ObjectList items={sky.planets} empty={kidsEnabled ? "Ahora los planetas están escondidos o el Sol los tapa con su luz." : "Ningún planeta visible ahora (bajo el horizonte o tapado por la luz del día)."} />
                {sky.telescopicPlanets?.length > 0 && <p className="right-now__hint">Sólo con telescopio: {sky.telescopicPlanets.map((item) => `${item.name} (${compassName(item.az)})`).join(", ")}.</p>}
                {sky.planetsHiddenByDaylight.length > 0 && <p className="right-now__hint">Sobre el horizonte pero ocultos por la claridad: {sky.planetsHiddenByDaylight.map((item) => item.name).join(", ")}.</p>}
              </>
            ) : <p>{snapshot.planets}</p>}
          </article>

          <article className="right-now__card">
            <h3><span aria-hidden="true">⭐</span> Estrellas brillantes ahora</h3>
            {sky ? <ObjectList items={sky.stars} empty="De día las estrellas no se ven: volvé después del crepúsculo." /> : <ul>{snapshot.skyObjects.map((item) => <li key={item}>{item}</li>)}</ul>}
          </article>

          <article className="right-now__card">
            <h3><span aria-hidden="true">✳️</span> Constelaciones a la vista</h3>
            {sky?.constellations?.length ? (
              <ul className="right-now__chips">
                {sky.constellations.map((item) => <li key={item.name}>{item.name} <span className="tabular-nums">{item.compass} · {Math.round(item.alt)}°</span></li>)}
              </ul>
            ) : <p className="right-now__empty">Se verán cuando oscurezca.</p>}
          </article>

          <article className="right-now__card">
            <h3><span aria-hidden="true">🌌</span> Cielo profundo recomendado</h3>
            {sky ? <ObjectList items={sky.deepSky} empty="Esperá la noche cerrada para cúmulos, nebulosas y galaxias." /> : <p>Disponible con cielo oscuro.</p>}
          </article>

          <article className="right-now__card right-now__card--wide">
            <h3><span aria-hidden="true">☁️</span> Condiciones orientativas</h3>
            <p><b>Nubosidad:</b> {snapshot.conditions?.cloudCover || "No disponible"}. <b>Seeing:</b> {snapshot.conditions?.seeing || "No disponible"}. <b>Transparencia:</b> {snapshot.conditions?.transparency || "No disponible"}.</p>
            <p>{snapshot.conditions?.bortle || ""}</p>
          </article>
        </div>
      )}
    </section>
  );
}
