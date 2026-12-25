import "./Layout.css";
import { useEffect, useState } from "react";
import Footer from "./Footer/Footer";
import DonationButton from "../Navigation/DonationButton/DonationButton";
import { useRedNightMode } from "../../shared/hooks/useRedNightMode";

const links = [
  ["inicio", "Inicio"],
  ["juego", "Cazadores del Cielo"],
  ["galeria", "Galería"],
  ["investigacion", "Investigación"],
  ["luna", "Luna"],
  ["astro-hub", "Mi Cielo"],
];

export default function Layout({ activeSection, onNavigate, children }) {
  const [now, setNow] = useState(() => new Date());
  // Luz roja compartida con el observatorio (un solo estado, un solo filtro).
  const [redNightMode, setRedNightMode] = useRedNightMode();

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(id);
  }, []);

  let timeZone;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Argentina/Buenos_Aires";
  } catch {
    timeZone = "America/Argentina/Buenos_Aires";
  }
  let lunaFullDate = "Fecha lunar";
  let lunaShortDate = "Luna";
  try {
    lunaFullDate = new Intl.DateTimeFormat("es-AR", {
      timeZone,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now);
    const shortWeekday = new Intl.DateTimeFormat("es-AR", { timeZone, weekday: "short" }).format(now).replace(".", "");
    const day = new Intl.DateTimeFormat("es-AR", { timeZone, day: "2-digit" }).format(now);
    const month = new Intl.DateTimeFormat("es-AR", { timeZone, month: "2-digit" }).format(now);
    lunaShortDate = `Luna · ${shortWeekday} ${day}/${month}`;
  } catch {
    lunaFullDate = new Intl.DateTimeFormat("es-AR", {
      timeZone: "America/Argentina/Buenos_Aires",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now);
    lunaShortDate = "Luna";
  }

  const integratedActive = ["cielo", "mi-cielo", "telescopios", "astro-hub"].includes(activeSection);

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => onNavigate("inicio")} aria-label="AstroAmigos. Ir a inicio">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" focusable="false">
              <circle className="brand-mark__halo" cx="24" cy="24" r="22" />
              <path className="brand-mark__dome" d="M9 33a15 15 0 0 1 30 0z" />
              <path className="brand-mark__slit" d="M22 18.4 25.6 18.2 27.2 33H21.4z" />
              <rect className="brand-mark__base" x="7" y="33" width="34" height="5" rx="1.6" />
              <path className="brand-mark__beam" d="M24.6 19 33.5 8.5" />
              <path className="brand-mark__star" d="M36 4.2l1.1 2.6 2.6 1.1-2.6 1.1L36 11.6l-1.1-2.6-2.6-1.1 2.6-1.1z" />
              <circle className="brand-mark__twinkle" cx="13" cy="12" r="1.2" />
            </svg>
          </span>
          <span className="brand-text">
            <span className="brand-name">Astro<span className="brand-name__accent">Amigos</span></span>
            <span className="brand-tagline">Observatorio compartido</span>
          </span>
        </button>
        <div className="topbar__navigation">
          <nav aria-label="Secciones principales">
            {links.map(([id, label]) => (
              <button
                key={id}
                className={`${(activeSection === id || (id === "astro-hub" && integratedActive)) ? "active" : ""}${id === "luna" ? " luna-nav-date" : ""}${id === "astro-hub" ? " astro-hub-nav-date" : ""}`}
                onClick={() => onNavigate(id)}
                title={id === "luna" ? lunaFullDate : undefined}
                aria-label={id === "luna" ? `Luna. ${lunaFullDate}` : undefined}
              >
                {id === "luna" ? lunaShortDate : label}
              </button>
            ))}
          </nav>
          <div className="topbar__actions">
            <label className={`night-switch${redNightMode ? " is-red" : ""}`}>
              <input
                type="checkbox"
                checked={redNightMode}
                onChange={(event) => setRedNightMode(event.target.checked)}
                aria-label={redNightMode ? "Desactivar luz roja" : "Activar luz roja"}
              />
              <span className="night-switch__track" aria-hidden="true">
                <span className="night-switch__sun">☀️</span>
                <span className="night-switch__moon">🌙</span>
                <span className="night-switch__thumb" />
              </span>
            </label>
            <DonationButton onClick={() => onNavigate("colectas")} active={activeSection === "colectas"} />
          </div>
        </div>
      </header>
      <main className="app-main">{children}</main>
      <Footer />
    </div>
  );
}
