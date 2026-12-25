import { FOUNDERS } from "../../../config/founder";
import "./Footer.css";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="app-footer">
      <span>ASTROAMIGOS / OBSERVATORIO COMUNITARIO</span>
      <span className="app-footer__founder">
        {FOUNDERS.role}: <strong>{FOUNDERS.names.join(" / ")}</strong>
      </span>
      <span className="mono">SKY SYSTEM 2026</span>
      <small className="app-footer__rights tabular-nums">
        © {year} AstroAmigos. Todos los derechos reservados.
      </small>
    </footer>
  );
}
