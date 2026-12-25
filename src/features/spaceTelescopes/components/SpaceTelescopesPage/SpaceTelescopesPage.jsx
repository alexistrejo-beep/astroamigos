import { comparisonRows, spaceTelescopes } from "../../data/spaceTelescopesData";
import { useExplanationMode } from "../../hooks/useExplanationMode";
import { useTelescopeModal } from "../../hooks/useTelescopeModal";
import { findTelescope } from "../../utils/telescopeUtils";
import KidsModeToggle from "../KidsModeToggle/KidsModeToggle";
import TelescopeCard from "../TelescopeCard/TelescopeCard";
import TelescopeComparison from "../TelescopeComparison/TelescopeComparison";
import TelescopeComparisonsSection from "../TelescopeComparisonsSection/TelescopeComparisonsSection";
import TelescopeDetailModal from "../TelescopeDetailModal/TelescopeDetailModal";
import TelescopePhotosFeed from "../TelescopePhotosFeed/TelescopePhotosFeed";
import SplitTelescopePhotoViewer from "../SplitTelescopePhotoViewer";
import ComparisonStudio from "../ComparisonStudio/ComparisonStudio";
import HubbleToWebbProgression from "../HubbleToWebbProgression/HubbleToWebbProgression";
import "./SpaceTelescopesPage.css";

export default function SpaceTelescopesPage() {
  const { mode, setMode, isKids } = useExplanationMode();
  const modal = useTelescopeModal();
  const selected = findTelescope(spaceTelescopes, modal.selectedId);

  return (
    <section className={`space-telescopes${isKids ? " is-kids" : ""}`}>
      <header className="space-telescopes__header">
        <p className="eyebrow">Observatorios en órbita</p>
        <h1>Telescopios espaciales</h1>
        <p className="space-telescopes__intro">
          {isKids
            ? "Son cámaras gigantes que viajan por el espacio para sacarle fotos al universo. ¡Conoce a tres de los más famosos!"
            : "Hubble, James Webb y el recién lanzado Nancy Grace Roman: qué son, dónde están y qué le aportan a la ciencia."}
        </p>
        <KidsModeToggle mode={mode} onChange={setMode} />
      </header>

      <div className="space-telescopes__grid">
        {spaceTelescopes.map((telescope) => (
          <TelescopeCard key={telescope.id} telescope={telescope} isKids={isKids} onOpenDetail={modal.open} />
        ))}
      </div>

      <TelescopePhotosFeed isKids={isKids} onOpenTelescope={modal.open} />

      <HubbleToWebbProgression mode={mode} onModeChange={setMode} />

      <ComparisonStudio mode={mode} onModeChange={setMode} />

      <SplitTelescopePhotoViewer isKids={isKids} />

      <TelescopeComparisonsSection mode={mode} onModeChange={setMode} isKids={isKids} />

      <TelescopeComparison telescopes={spaceTelescopes} rows={comparisonRows} isKids={isKids} />

      <p className="space-telescopes__note">
        Datos de NASA, ESA y STScI, revisados en diciembre de 2026. Fotos e ilustraciones de NASA (dominio público) y ESA/Webb (CC BY 4.0).
      </p>

      {selected && <TelescopeDetailModal telescope={selected} mode={mode} onModeChange={setMode} onClose={modal.close} />}
    </section>
  );
}
