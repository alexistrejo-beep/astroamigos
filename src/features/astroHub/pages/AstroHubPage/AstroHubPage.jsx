import { useEffect, useState } from "react";
import AstroHubErrorBoundary from "../../components/AstroHubErrorBoundary/AstroHubErrorBoundary";
import AstroHubHero from "../../components/AstroHubHero/AstroHubHero";
import AstroHubNavigation from "../../components/AstroHubNavigation/AstroHubNavigation";
import AstroHubStatus from "../../components/AstroHubStatus/AstroHubStatus";
import MySkyToolbox from "../../components/MySkyToolbox/MySkyToolbox";
import { useAstroHub } from "../../hooks/useAstroHub";
import { SkyCalendarPage } from "../../../skyCalendar";
import { MySkyPage, SkyNowSummary } from "../../../mySky";
import { SpaceTelescopesPage } from "../../../spaceTelescopes";
import "./AstroHubPage.css";

const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const HUB_TABS = ["resumen", "cielo", "mi-cielo", "telescopios"];
// Pestaña interna → sección de la ruta (la pestaña "resumen" es #/observatorio).
const sectionForTab = (tab) => (tab === "resumen" ? "astro-hub" : tab);

export default function AstroHubPage({ initialSection = "resumen", onNavigate }) {
  const hub = useAstroHub(initialSection);
  const [pendingAnchor, setPendingAnchor] = useState(null);

  // La ruta manda: si cambia desde afuera (barra superior, Atrás/Adelante), se sigue la pestaña.
  const { setActiveSection } = hub;
  useEffect(() => {
    if (HUB_TABS.includes(initialSection)) setActiveSection(initialSection);
  }, [initialSection, setActiveSection]);

  const navigateIntegrated = (section) => {
    if (HUB_TABS.includes(section)) {
      hub.setActiveSection(section);
      if (onNavigate) onNavigate(sectionForTab(section)); // actualiza la dirección (#/cielo, #/mi-cielo…)
      else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    } else if (onNavigate) {
      onNavigate(section);
    }
  };

  // Abrir un bloque concreto de Mi cielo (ubicación, bóveda, bitácora…) desde sus cajitas.
  const openMySkyBlock = (anchor) => {
    hub.setActiveSection("mi-cielo");
    setPendingAnchor(anchor);
    if (onNavigate && hub.activeSection !== "mi-cielo") onNavigate("mi-cielo");
  };

  useEffect(() => {
    if (!pendingAnchor || hub.activeSection !== "mi-cielo") return undefined;
    const id = window.setTimeout(() => {
      document.getElementById(pendingAnchor)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      setPendingAnchor(null);
    }, 150); // después del salto arriba que hace el cambio de ruta
    return () => window.clearTimeout(id);
  }, [pendingAnchor, hub.activeSection]);

  return (
    <AstroHubErrorBoundary>
      <main className="astro-hub">
        <AstroHubHero
          now={hub.now}
          timeZone={hub.timeZone}
          location={hub.location}
          kidsEnabled={hub.kidsEnabled}
          onKidsChange={hub.setKidsEnabled}
          redNightMode={hub.redNightMode}
          onNightModeChange={hub.setRedNightMode}
        />
        <AstroHubNavigation active={hub.activeSection} onChange={navigateIntegrated} />
        <AstroHubStatus status={hub.status} />

        {hub.status === "success" && hub.activeSection === "resumen" && (
          <>
            <AstroHubErrorBoundary><SkyNowSummary onOpen={openMySkyBlock} kidsEnabled={hub.kidsEnabled} /></AstroHubErrorBoundary>
            <MySkyToolbox onOpen={openMySkyBlock} />
            <div className="astro-hub-links">
              <button type="button" onClick={() => navigateIntegrated("cielo")}>Abrir Cielo</button>
              <button type="button" onClick={() => navigateIntegrated("telescopios")}>Abrir Mi telescopio</button>
              <button type="button" onClick={() => navigateIntegrated("galeria")}>Galería compartida</button>
              <button type="button" onClick={() => navigateIntegrated("juego")}>Minijuego astrónomo/a</button>
            </div>
          </>
        )}

        {hub.status === "success" && hub.activeSection === "cielo" && (
          <section className="astro-hub-feature">
            <header><h2>Cielo</h2><button type="button" onClick={() => onNavigate?.("cielo")}>Abrir vista completa</button></header>
            <AstroHubErrorBoundary><SkyCalendarPage /></AstroHubErrorBoundary>
          </section>
        )}

        {hub.status === "success" && hub.activeSection === "mi-cielo" && (
          <>
            <MySkyToolbox onOpen={openMySkyBlock} title="Ir a cada bloque" />
            <section className="astro-hub-feature">
              <header><h2>Mi cielo</h2><button type="button" onClick={() => onNavigate?.("mi-cielo")}>Abrir vista completa</button></header>
              <AstroHubErrorBoundary><MySkyPage kidsEnabled={hub.kidsEnabled} onKidsChange={hub.setKidsEnabled} /></AstroHubErrorBoundary>
            </section>
          </>
        )}

        {hub.status === "success" && hub.activeSection === "telescopios" && (
          <section className="astro-hub-feature">
            <header><h2>Mi telescopio</h2><button type="button" onClick={() => onNavigate?.("telescopios")}>Abrir vista completa</button></header>
            <AstroHubErrorBoundary><SpaceTelescopesPage /></AstroHubErrorBoundary>
          </section>
        )}
      </main>
    </AstroHubErrorBoundary>
  );
}
