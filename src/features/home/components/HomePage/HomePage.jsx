import { SKY_OBJECTS } from "../../../skyGame";
import CuriositySpark from "../CuriositySpark/CuriositySpark";
import QuoteHero from "../QuoteHero/QuoteHero";
import SectionLinks from "../SectionLinks/SectionLinks";
import DonationButton from "../../../../components/Navigation/DonationButton/DonationButton";
import "./HomePage.css";

/**
 * Inicio de AstroAmigos.
 * onNavigate(sectionId, options?) — options.focusObjectId orienta el juego hacia ese objeto.
 */
export default function HomePage({ onNavigate }) {
  return (
    <div className="home">
      <QuoteHero onStart={() => onNavigate("juego")} onShare={() => onNavigate("galeria")} />
      <div className="home__donate">
        <DonationButton variant="hero" onClick={() => onNavigate("colectas")} />
      </div>
      <CuriositySpark
        objects={SKY_OBJECTS}
        onExplore={(id) => onNavigate("juego", { focusObjectId: id })}
        onResearch={() => onNavigate("investigacion")}
      />
      <SectionLinks onNavigate={onNavigate} />
    </div>
  );
}
