import { useRef, useState } from "react";
import HemisphereLocationBar from "../HemisphereLocationBar/HemisphereLocationBar";
import RightNowSkyPanel from "../RightNowSkyPanel/RightNowSkyPanel";
import SkyEventsTimeline from "../SkyEventsTimeline/SkyEventsTimeline";
import MiniStellarium from "../MiniStellarium/MiniStellarium";
import MySkyErrorBoundary from "../MySkyErrorBoundary/MySkyErrorBoundary";
import { useMySky } from "../../hooks/useMySky";
import { useSkyTime } from "../../hooks/useSkyTime";
import "./MySkyPage.css";

const KIDS_KEY = "astroamigos:astroHub:kids";

function readKids() {
  try { return JSON.parse(localStorage.getItem(KIDS_KEY) || "false") === true; }
  catch { return false; }
}

/**
 * Mi cielo: ubicación/hemisferio, qué hay ahora, mini Stellarium (identificación, marcas y
 * catálogo tipo Messier) y eventos. `kidsEnabled`/`onKidsChange` son opcionales: si no llegan
 * desde el observatorio integrado, la página guarda la preferencia por su cuenta.
 */
export default function MySkyPage({ kidsEnabled, onKidsChange }) {
  const sky = useMySky();
  // Fecha/hora activa del mini Stellarium: en vivo con el reloj de useMySky, o fijada desde el calendario.
  const skyTime = useSkyTime({ clock: sky.clock, timeZone: sky.location?.timeZone });
  const stellariumRef = useRef(null);
  const [localKids, setLocalKids] = useState(readKids);
  const kids = kidsEnabled ?? localKids;
  const changeKids = (value) => {
    if (onKidsChange) onKidsChange(value);
    else {
      setLocalKids(value);
      try { localStorage.setItem(KIDS_KEY, JSON.stringify(value)); } catch { /* sin persistencia */ }
    }
  };

  const previewEvent = (isoDate) => {
    skyTime.setDate(isoDate);
    stellariumRef.current?.scrollIntoView?.({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };

  return (
    <section className="my-sky-page">
      <header className="my-sky-page__header">
        <p className="eyebrow">Observatorio personal</p>
        <h1>Mi Cielo</h1>
        <p>Horarios locales, orientación por hemisferio y eventos ajustados a tu ubicación.</p>
      </header>
      <div id="mi-cielo-ubicacion" className="my-sky-box">
      <HemisphereLocationBar
        locations={sky.locations}
        location={sky.location}
        onLocation={sky.setLocationId}
        hemisphere={sky.hemisphere}
        onHemisphere={sky.setHemisphere}
        onAdd={sky.addLocation}
        onRemove={sky.removeLocation}
        onLocate={sky.locateMe}
        geoStatus={sky.geoStatus}
      />
      </div>
      <div id="mi-cielo-ahora" className="my-sky-box">
      <RightNowSkyPanel
        now={sky.now}
        clock={sky.clock}
        location={sky.location}
        hemisphere={sky.hemisphere}
        snapshot={sky.snapshot}
        status={sky.status}
        error={sky.error}
        onRefresh={sky.refresh}
        kidsEnabled={kids}
      />
      </div>
      <div id="mi-cielo-boveda" className="my-sky-box">
      <MySkyErrorBoundary scope="Mini Stellarium" title="El mini Stellarium tuvo un problema" onReset={skyTime.goLive}>
        <MiniStellarium ref={stellariumRef} location={sky.location} hemisphere={sky.hemisphere} skyTime={skyTime} kidsEnabled={kids} onKidsChange={changeKids} />
      </MySkyErrorBoundary>
      </div>
      <div id="mi-cielo-eventos" className="my-sky-box">
      <SkyEventsTimeline location={sky.location} hemisphere={sky.hemisphere} onPreview={previewEvent} now={sky.clock} />
      </div>
    </section>
  );
}
