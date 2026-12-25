import MonthGrid from "../MonthGrid/MonthGrid";
import "./MoonDayCalendar.css";

/** Calendario lunar: cada día con su luna; al elegir un día cambia la fase de arriba. */
export default function MoonDayCalendar({ lunar }) {
  const cal = lunar?.calendar;
  if (!cal) return null;
  const timeZone = lunar.location?.timeZone;

  return (
    <section className="moon-day-calendar" aria-labelledby="moon-day-calendar-title">
      <header>
        <div>
          <p className="moon-day-calendar__kicker">Calendario lunar</p>
          <h2 id="moon-day-calendar-title">Cada día con su luna</h2>
        </div>
        <p>Tocá un día para ver su fase, su iluminación y cómo se ve. Las fases principales muestran su hora exacta.</p>
      </header>
      {cal.month.status === "success" ? (
        <MonthGrid
          view={cal.view}
          days={cal.month.days}
          todayKey={cal.todayKey}
          selectedKey={cal.selected?.key}
          hemisphere={lunar.hemisphere}
          timeZone={timeZone}
          onSelect={(key) => {
            cal.select(key);
            // Si la luna grande no está a la vista, se la acerca para ver el cambio de fase.
            const moon = document.querySelector(".moon-today .animated-moon");
            const rect = moon?.getBoundingClientRect?.();
            if (rect && (rect.bottom < 0 || rect.top > window.innerHeight)) {
              const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
              moon.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
            }
          }}
          onStep={cal.stepDay}
          onPrev={() => cal.goTo(-1)}
          onNext={() => cal.goTo(1)}
          onToday={cal.goToday}
        />
      ) : (
        <p className="moon-day-calendar__error" role="alert">No se pudo calcular este mes. {cal.month.error}</p>
      )}
    </section>
  );
}
