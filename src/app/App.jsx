import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import Layout from "../components/Layout/Layout";
import { HomePage } from "../features/home";
import AppErrorBoundary from "../shared/components/AppErrorBoundary/AppErrorBoundary";
import { routeFromHash, hashFromRoute } from "./routes";
import "./App.css";

// Cada sección se descarga recién cuando se abre: el Inicio carga mucho más rápido.
const GalleryPage = lazy(() => import("../features/gallery/components/GalleryPage/GalleryPage"));
const ResearchPage = lazy(() => import("../features/research/components/ResearchPage/ResearchPage"));
const MoonCalendarPage = lazy(() => import("../features/moonCalendar").then((m) => ({ default: m.MoonCalendarPage })));
const AstroHubPage = lazy(() => import("../features/astroHub").then((m) => ({ default: m.AstroHubPage })));
const SkyGamePage = lazy(() => import("../features/skyGame").then((m) => ({ default: m.SkyGamePage })));
const FundraiserPage = lazy(() => import("../features/telescopeFundraiser").then((m) => ({ default: m.FundraiserPage })));

// Pestañas internas del observatorio (Mi Cielo) ↔ sección de la ruta.
const HUB_TAB_BY_SECTION = { "astro-hub": "resumen", cielo: "cielo", "mi-cielo": "mi-cielo", telescopios: "telescopios" };

function SectionLoading() {
  return <p className="section-loading" role="status">Cargando sección…</p>;
}

export default function App() {
  // La sección vive en la dirección (#/luna, #/colectas…): funcionan Atrás/Adelante, recargar y compartir el link.
  const [route, setRoute] = useState(() => routeFromHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(routeFromHash(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((section, options = {}) => {
    const next = { section, options };
    const hash = hashFromRoute(next);
    if (window.location.hash === hash || (hash === "#/" && !window.location.hash)) {
      // Misma ruta: sólo se actualiza el estado (p. ej. otras opciones) y se vuelve arriba.
      setRoute(routeFromHash(hash));
      window.scrollTo({ top: 0 });
    } else {
      window.location.hash = hash; // dispara "hashchange" y queda en el historial
    }
  }, []);

  const { section, options } = route;
  const hubTab = HUB_TAB_BY_SECTION[section];

  let page;
  if (section === "inicio") page = <HomePage onNavigate={navigate} />;
  else if (section === "juego") page = <SkyGamePage key={options.focusObjectId ?? "juego"} focusObjectId={options.focusObjectId} />;
  else if (section === "galeria") page = <GalleryPage />;
  else if (section === "investigacion") page = <ResearchPage />;
  else if (section === "luna") page = <MoonCalendarPage />;
  else if (hubTab) page = <AstroHubPage initialSection={hubTab} onNavigate={navigate} />;
  else if (section === "colectas") page = <FundraiserPage />;
  else page = <HomePage onNavigate={navigate} />;

  return (
    <AppErrorBoundary title="AstroAmigos tuvo un problema" message="La aplicación encontró un error inesperado. Probá de nuevo antes de recargar la página.">
      <Layout activeSection={section} onNavigate={(id) => navigate(id)}>
        <Suspense fallback={<SectionLoading />}>{page}</Suspense>
      </Layout>
    </AppErrorBoundary>
  );
}
