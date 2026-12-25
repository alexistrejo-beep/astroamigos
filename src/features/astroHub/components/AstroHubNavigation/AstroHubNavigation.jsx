import { ASTRO_HUB_SECTIONS } from "../../data/astroHubData";
import "./AstroHubNavigation.css";

export default function AstroHubNavigation({ active, onChange }) {
  return (
    <nav className="astro-hub-navigation" aria-label="Secciones integradas">
      {ASTRO_HUB_SECTIONS.map((section) => (
        <button key={section.id} type="button" className={active === section.id ? "active" : ""} aria-current={active === section.id ? "page" : undefined} onClick={() => onChange(section.id)}>
          <strong>{section.label}</strong><small>{section.title}</small>
        </button>
      ))}
    </nav>
  );
}
