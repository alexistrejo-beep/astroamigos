import { forwardRef, useCallback, useMemo, useRef, useState } from "react";
import SkyDomeCanvas from "../SkyDomeCanvas/SkyDomeCanvas";
import SkyObserverHud from "../SkyObserverHud/SkyObserverHud";
import SkyControls from "../SkyControls/SkyControls";
import MarkedObjectsList from "../MarkedObjectsList/MarkedObjectsList";
import MessierCatalogPanel from "../MessierCatalogPanel/MessierCatalogPanel";
import MySkyErrorBoundary from "../MySkyErrorBoundary/MySkyErrorBoundary";
import { useSkyDome } from "../../hooks/useSkyDome";
import { useSkyMarks } from "../../hooks/useSkyMarks";
import { useMessierCatalog } from "../../hooks/useMessierCatalog";
import { nearestConstellation } from "../../utils/skyNowEngine";
import "./MiniStellarium.css";

const DEFAULT_OPTIONS = { lines: true, labels: true, grid: false, below: false };

/**
 * Mini Stellarium de Mi Cielo. Recibe de MySkyPage la ubicación/hemisferio activos
 * (useMySky) y la fecha/hora activa (useSkyTime), y orquesta bóveda, HUD, marcas y catálogo.
 */
const MiniStellarium = forwardRef(function MiniStellarium({ location, hemisphere, skyTime, kidsEnabled = false, onKidsChange }, ref) {
  const catalog = useMessierCatalog();
  const marks = useSkyMarks();
  const dome = useSkyDome({ location, hemisphere, date: skyTime.date, customObjects: catalog.customItems });
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [formOpen, setFormOpen] = useState(false);
  const [formSeed, setFormSeed] = useState(null);
  const domeRef = useRef(null);
  // Constelación más cercana al centro de la vista (para decir "estás mirando cerca de…").
  const nearConstellation = useMemo(
    () => nearestConstellation(dome.scene?.labels, dome.center.az, dome.center.alt),
    [dome.scene?.labels, dome.center.az, dome.center.alt],
  );

  const toggleMark = useCallback((object) => marks.toggleMark(object, { date: skyTime.date, location }), [marks, skyTime.date, location]);

  const markReticle = useCallback(() => {
    const target = dome.underReticle ?? dome.selected;
    if (target) toggleMark(target);
  }, [dome.underReticle, dome.selected, toggleMark]);

  const focus = useCallback((key) => {
    const found = dome.focusKey(key);
    if (found) domeRef.current?.scrollIntoView?.({ behavior: "smooth", block: "center" });
  }, [dome]);

  const seedFrom = useCallback((source) => {
    setFormSeed({ az: source.az, alt: source.alt, nonce: Date.now() });
    setFormOpen(true);
  }, []);

  const addObject = useCallback((input) => {
    const created = catalog.addObject(input, { date: skyTime.date, location });
    dome.setSelectedKey(`custom:${created.code}`);
    return created;
  }, [catalog, skyTime.date, location, dome]);

  return (
    <section className="mini-stellarium" ref={ref} aria-label="Mini Stellarium">
      <header className="mini-stellarium__header">
        <div>
          <p className="eyebrow">Planetario interactivo</p>
          <h2>Mi cielo en vivo</h2>
          <p>Arrastrá para mirar alrededor, usá la rueda o pellizcá para hacer zoom y tocá un objeto para inspeccionarlo. Posiciones calculadas para {location?.name}.</p>
        </div>
      </header>

      <SkyControls
        skyTime={skyTime}
        view={dome.view}
        onZoom={dome.zoom}
        onLookAt={(az, alt) => dome.lookAt(az, alt)}
        onReset={dome.resetView}
        options={options}
        onOption={(id, value) => setOptions((current) => ({ ...current, [id]: value }))}
        objects={dome.objects}
        onSearch={focus}
      />

      <div className="mini-stellarium__stage">
        <div ref={domeRef}>
          <MySkyErrorBoundary scope="Bóveda" title="No pudimos dibujar la bóveda celeste" compact>
            <SkyDomeCanvas
              scene={dome.scene}
              view={dome.view}
              status={dome.status}
              error={dome.error}
              onPan={dome.pan}
              onZoom={dome.zoom}
              onSelect={dome.setSelectedKey}
              onMarkReticle={markReticle}
              selectedKey={dome.selectedKey}
              reticleKey={dome.underReticle?.key ?? null}
              markedKeys={marks.markedKeys}
              options={options}
            />
          </MySkyErrorBoundary>
          <p className="mini-stellarium__legend">
            <span><i className="dot star" />Estrella</span>
            <span><i className="dot planet" />Planeta</span>
            <span><i className="dot dso" />Cielo profundo</span>
            <span><i className="dot custom" />Mi catálogo (AA)</span>
            <span><i className="dot mark" />Marcado</span>
            <span className="mini-stellarium__keys">Teclado: flechas · + / − · Enter marca · Esc deselecciona</span>
          </p>
        </div>
        <MySkyErrorBoundary scope="HUD" title="No pudimos mostrar los datos de observación" compact>
          <SkyObserverHud
            location={location}
            hemisphere={hemisphere}
            date={skyTime.date}
            isLive={skyTime.isLive}
            center={dome.center}
            fov={dome.view.fov}
            skyPhase={dome.skyPhase}
            visiblePlanets={dome.visiblePlanets}
            underReticle={dome.underReticle}
            selected={dome.selected}
            isMarked={marks.isMarked}
            onToggleMark={toggleMark}
            onCenter={(object) => focus(object.key)}
            onRegister={seedFrom}
            nearConstellation={nearConstellation}
            kidsEnabled={kidsEnabled}
            onKidsChange={onKidsChange}
          />
        </MySkyErrorBoundary>
      </div>

      <div className="mini-stellarium__panels">
        <div id="mi-cielo-catalogo" className="mini-stellarium__panel">
        <MySkyErrorBoundary scope="Catálogo" title="No pudimos mostrar el catálogo" compact>
          <MessierCatalogPanel
            catalog={catalog}
            objectsByKey={dome.objectsByKey}
            isMarked={marks.isMarked}
            onToggleMark={toggleMark}
            onFocus={focus}
            formOpen={formOpen}
            onFormOpen={(open) => { setFormOpen(open); if (open && !formSeed) seedFrom(dome.center); }}
            formSeed={formSeed}
            onAdd={addObject}
            onUseReticle={() => seedFrom(dome.center)}
            date={skyTime.date}
            location={location}
          />
        </MySkyErrorBoundary>
        </div>
        <div id="mi-cielo-bitacora" className="mini-stellarium__panel">
        <MySkyErrorBoundary scope="Marcas" title="No pudimos mostrar la bitácora" compact>
          <MarkedObjectsList
            marks={marks.marks}
            status={marks.status}
            error={marks.error}
            notice={marks.notice}
            availableKeys={dome.objectsByKey}
            onFocus={focus}
            onRemove={marks.removeMark}
            onClear={marks.clearMarks}
            onNote={marks.updateNote}
          />
        </MySkyErrorBoundary>
        </div>
      </div>
    </section>
  );
});

export default MiniStellarium;
