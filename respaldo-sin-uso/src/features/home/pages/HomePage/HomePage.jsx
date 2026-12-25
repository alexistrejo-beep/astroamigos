import HeroSection from "../../components/HeroSection/HeroSection";
import HomeAccessGrid from "../../components/HomeAccessGrid/HomeAccessGrid";
import CuriosityTrigger from "../../components/CuriosityTrigger/CuriosityTrigger";
import GameCompass from "../../components/GameCompass/GameCompass";
import "./HomePage.css";

export default function HomePage({ onNavigate }) {
  const scrollToExplore = () => {
    document.getElementById("home-explore")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="home-page">
      <HeroSection onExplore={scrollToExplore} />
      <div id="home-explore">
        <HomeAccessGrid onNavigate={onNavigate} />
      </div>
      <CuriosityTrigger onNavigate={onNavigate} />
      <GameCompass onNavigate={onNavigate} />
    </div>
  );
}
