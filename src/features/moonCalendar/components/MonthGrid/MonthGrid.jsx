import { useEffect, useRef } from "react";
import { formatTime } from "../../../../shared/time/zonedTime";
import { WEEKDAYS } from "../../utils/monthGrid";
import { QUARTER_NAMES, dayPhaseName, formatPercent } from "../../utils/phaseNames";
import MoonGlyph from "../MoonGlyph/MoonGlyph";
import "./MonthGrid.css";

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const monthTitle = (year, month) => capitalize(
  new Intl.DateTimeFormat("es", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 15))));

const KEY_STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/** Cuadrícula mensual interactiva con la fase de cada día (a mediodía local). */
export default function MonthGrid({ view, days, todayKey, selectedKey, hemisphere, timeZone, onSelect, onStep, onPrev, onNext, onToday }) {
  const cellsRef = useRef(null);
  const keyboardNav = useRef(false);

  // Tras moverse con las flechas (aunque cambie el mes), el foco sigue al día seleccionado
  useEffect(() => {
    const box = cellsRef.current;
    if (!keyboardNav.current) return;
    keyboardNav.current = false;
    box?.querySelector(".month-day.is-selected")?.focus();
  }, [selectedKey]);

  const onKeyDown = (e) => {
    const step = KEY_STEPS[e.key];
    if (!step || !onStep) return;
    e.preventDefault();
    keyboardNav.current = true;
    onStep(step);
  };

  return (
    <section className="month-grid" aria-label="Calendario lunar mensual">
      <header className="month-grid__header">
        <button type="button" onClick={onPrev} aria-label="Mes anterior">‹</button>
        <h2>{monthTitle(view.year, view.month)}</h2>
        <button type="button" onClick={onNext} aria-label="Mes siguiente">›</button>
        <button type="button" className="month-grid__today" onClick={onToday}>Hoy</button>
      </header>

      <div className="month-grid__weekdays mono" aria-hidden="true">
        {WEEKDAYS.map((w) => <span key={w}>{w}</span>)}
      </div>

      <div className="month-grid__cells" ref={cellsRef} onKeyDown={onKeyDown}>
        {days.map((d, i) => {
          if (!d) return <span key={`empty-${i}`} className="month-grid__empty" />;
          const name = dayPhaseName(d.state, d.event);
          const classes = ["month-day", d.key === todayKey && "is-today", d.key === selectedKey && "is-selected", d.event && "has-event"].filter(Boolean).join(" ");
          return (
            <button
              key={d.key}
              type="button"
              className={classes}
              onClick={() => onSelect(d.key)}
              aria-pressed={d.key === selectedKey}
              tabIndex={d.key === selectedKey ? 0 : -1}
              aria-label={`${d.day}: ${name}, ${formatPercent(d.state.illumination)} iluminada${d.event ? `, ${QUARTER_NAMES[d.event.quarter]} a las ${formatTime(d.event.date, timeZone)}` : ""}`}
            >
              <span className="month-day__num mono">{d.day}</span>
              <MoonGlyph illumination={d.state.illumination} waxing={d.state.waxing} hemisphere={hemisphere} size={34} />
              {!d.event && <span className="month-day__name">{name}</span>}
              <span className="month-day__pct mono">{formatPercent(d.state.illumination)}</span>
              {d.event && <span className="month-day__event">{QUARTER_NAMES[d.event.quarter]} <b className="mono">{formatTime(d.event.date, timeZone)}</b></span>}
            </button>
          );
        })}
      </div>
      <p className="month-grid__note">Iluminación calculada a mediodía local. Las horas de las fases principales están en {timeZone}. Con el teclado: ← → cambian de día, ↑ ↓ de semana.</p>
    </section>
  );
}
