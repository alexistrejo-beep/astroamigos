import { useAstroEvents } from "../../hooks/useAstroEvents";
import { useMySky } from "../../hooks/useMySky";
import { formatInZone, upcomingEvents } from "../../utils/skyTimeEngine";
import { compassName, formatDuration, formatShortLocal, minutesUntil, relativeText } from "../../utils/skyNowEngine";
import "./SkyNowSummary.css";

/** Resumen compacto de Mi cielo. onOpen(idDelBloque) abre el detalle. */
export default function SkyNowSummary({ onOpen, kidsEnabled = false }) {
  const sky = useMySky();
  const { location, clock, snapshot, status } = sky;
  const tz = location.timeZone;
  const time = formatInZone(clock, tz);
  const now = snapshot?.sky;
  const { events } = useAstroEvents(location, clock);
  const nextEvent = upcomingEvents(events, clock)[0] ?? null;

  return (
    <section className="sky-now-summary" aria-labelledby="sky-now-summary-title">
      <header>
        <div>
          <p className="sky-now-summary__kicker">Hoy en mi cielo</p>
          <h2 id="sky-now-summary-title">{location.name}</h2>
          <p className="tabular-nums">{time.local} · {time.offset} · Hemisferio {sky.hemisphere}</p>
        </div>
        <button type="button" onClick={() => onOpen?.("mi-cielo-ubicacion")}>Cambiar ubicación</button>
      </header>
      {status === "loading" && !snapshot && <p className="sky-now-summary__state" role="status">Calculando el cielo…</p>}
      {status === "error" && <p className="sky-now-summary__state" role="alert">{sky.error}</p>}
      {now && (
        <div className="sky-now-summary__grid">
          <article>
            <h3>Estado del cielo</h3>
            <strong>{now.phase.label}</strong>
            <p className="tabular-nums">Sol a {Math.round(now.sunAlt)}° de altura.</p>
          </article>
          <article className={now.window.isNow ? "is-open" : ""}>
            <h3>Ventana de observación</h3>
            <strong className="tabular-nums">{now.window.start ? (now.window.isNow ? "Abierta ahora" : relativeText(minutesUntil(now.window.start, clock))) : "Sin noche oscura"}</strong>
            <p className="tabular-nums">{now.window.start ? `${formatShortLocal(now.window.start, tz)} → ${formatShortLocal(now.window.end, tz)} · ${formatDuration(now.window.durationMin)}` : now.window.note}</p>
          </article>
          <article>
            <h3>Planetas visibles</h3>
            <strong>{now.planets.length ? now.planets.map((item) => item.name).join(", ") : kidsEnabled ? "Escondidos por ahora" : "Ninguno ahora"}</strong>
            <p>{now.planets.length ? now.planets.map((item) => `${item.name}: ${compassName(item.az)}`).join(" · ") : "Bajo el horizonte o tapados por la luz del día."}</p>
          </article>
          <article>
            <h3>Constelaciones</h3>
            <strong>{now.constellations.length ? `${now.constellations.length} a la vista` : "Al oscurecer"}</strong>
            <p>{now.constellations.slice(0, 4).map((item) => item.name).join(", ") || "Volvé después del crepúsculo."}</p>
          </article>
          <article>
            <h3>Próximo evento</h3>
            <strong>{nextEvent?.title ?? "Sin eventos próximos"}</strong>
            {nextEvent && <p className="tabular-nums">{formatInZone(nextEvent.date, tz).local} · {relativeText(minutesUntil(nextEvent.date, clock))}</p>}
          </article>
          <article>
            <h3>Para empezar</h3>
            <strong>{now.observable ? (kidsEnabled ? "¡Salí a mirar!" : "Buen momento para salir") : "Prepará la noche"}</strong>
            <p>{now.observable ? "Abrí la bóveda, apuntá la mira y marcá lo que veas." : "Revisá la bóveda en modo simulado para planificar."}</p>
          </article>
        </div>
      )}
    </section>
  );
}
