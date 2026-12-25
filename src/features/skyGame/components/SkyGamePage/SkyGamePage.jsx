import { useCallback, useMemo, useState } from "react";
import { getAstronomer } from "../../data/astronomers";
import { getSkyObject, SKY_OBJECTS } from "../../data/skyObjects";
import { useKeyboardControls } from "../../hooks/useKeyboardControls";
import { useSkyCamera } from "../../hooks/useSkyCamera";
import { useSkyGame } from "../../hooks/useSkyGame";
import { findObjectInReticle } from "../../utils/skyMath";
import BadgeShelf from "../BadgeShelf/BadgeShelf";
import CharacterSelect from "../CharacterSelect/CharacterSelect";
import Compass from "../Compass/Compass";
import DiscoveryCard from "../DiscoveryCard/DiscoveryCard";
import Logbook from "../Logbook/Logbook";
import MissionPanel from "../MissionPanel/MissionPanel";
import PlayerBadge from "../PlayerBadge/PlayerBadge";
import SkyViewport from "../SkyViewport/SkyViewport";
import ViewControls from "../ViewControls/ViewControls";
import "./SkyGamePage.css";

/** `focusObjectId` (opcional): orienta la vista inicial hacia ese objeto (p. ej. desde Inicio). */
export default function SkyGamePage({ focusObjectId = null }) {
  const game = useSkyGame();
  const { state, book, difficulty, mission, target, discoveredIds, actions } = game;
  const [initialView] = useState(() => {
    const focus = getSkyObject(focusObjectId);
    return focus ? { yaw: focus.az, pitch: Math.max(18, focus.alt), fov: 90 } : undefined;
  });
  const cam = useSkyCamera(initialView);
  const [showLines, setShowLines] = useState(false);

  const lockedObj = useMemo(
    () => findObjectInReticle(SKY_OBJECTS, cam.camera, cam.viewport, difficulty.reticle, difficulty.sizeScale),
    [cam.camera, cam.viewport, difficulty],
  );

  // Paso de giro proporcional al zoom: con más zoom, pasos más finos
  const step = cam.fovX * 0.05;
  const rotateStep = useCallback((sx, sy) => cam.rotate(sx * step, sy * step), [cam, step]);

  const identify = useCallback(() => {
    if (lockedObj) actions.identify(lockedObj.id);
    else actions.miss();
  }, [lockedObj, actions]);

  const centerAndIdentify = useCallback(
    (obj) => cam.animateTo(obj.az, obj.alt, () => actions.identify(obj.id)),
    [cam, actions],
  );

  const playing = state.status !== "loading" && !!state.profile;
  const cardOpen = !!state.discovery;

  useKeyboardControls(
    {
      rotate: (x, y) => !cardOpen && rotateStep(x, y),
      zoom: (f) => !cardOpen && cam.zoom(f),
      identify: () => (cardOpen ? actions.closeDiscovery() : identify()),
      hint: () => !cardOpen && target && actions.requestHint(),
      escape: () => cardOpen && actions.closeDiscovery(),
    },
    playing,
  );

  if (state.status === "loading") {
    return (
      <div className="sky-game__state" role="status">
        <span className="sky-game__spinner" aria-hidden="true" />
        Preparando el observatorio…
      </div>
    );
  }

  if (!state.profile) {
    return (
      <>
        {game.warning && <p className="sky-game__warning">{game.warning}</p>}
        <CharacterSelect savedProfiles={game.savedProfiles} onConfirm={actions.selectProfile} />
      </>
    );
  }

  const astronomer = getAstronomer(state.profile.characterId);
  const showTargetOnCompass =
    target && (difficulty.compassTarget === "always" || (difficulty.compassTarget === "hint" && state.hintUsed));

  return (
    <section className="sky-game">
      <header className="sky-game__header">
        <div>
          <p className="eyebrow">Minijuego · Cazadores del Cielo</p>
          <h1>Explora el cielo nocturno</h1>
        </div>
        <PlayerBadge
          astronomer={astronomer}
          nickname={state.profile.nickname}
          difficulty={difficulty}
          onRename={actions.renameProfile}
          onChange={actions.changeCharacter}
        />
      </header>

      {game.warning && <p className="sky-game__warning" role="alert">{game.warning}</p>}

      <div className="sky-game__layout">
        <div className="sky-game__stage">
          <SkyViewport
            camera={cam.camera}
            viewport={cam.viewport}
            ppd={cam.ppd}
            objects={SKY_OBJECTS}
            discoveredIds={discoveredIds}
            showLines={showLines}
            lockedOn={lockedObj?.id ?? null}
            reticleRadius={difficulty.reticle}
            sizeScale={difficulty.sizeScale}
            dimDeepSky={difficulty.dimDeepSky}
            onResize={cam.setViewport}
            onRotate={cam.rotate}
            onZoom={cam.zoom}
            onObjectClick={centerAndIdentify}
          >
            {mission && (
              <div className="sky-game__mission-chip">
                🎯 {mission.title}
                {mission.targets.length > 1 && <span className="mono"> · {book.missionProgress.length}/{mission.targets.length}</span>}
              </div>
            )}
            {state.feedback && <div className="sky-game__toast" role="status">{state.feedback.text}</div>}
            <ViewControls
              onRotate={rotateStep}
              onZoom={cam.zoom}
              onIdentify={identify}
              showLines={showLines}
              onToggleLines={() => setShowLines((v) => !v)}
              lockedOn={lockedObj?.id ?? null}
            />
            <Compass
              yaw={cam.camera.yaw}
              fovX={cam.fovX}
              targetAz={showTargetOnCompass ? target.az : null}
              onTurnTo={(az) => cam.animateTo(az, cam.camera.pitch)}
            />
            {cardOpen && (
              <DiscoveryCard discovery={state.discovery} astronomer={astronomer} nickname={state.profile.nickname} onClose={actions.closeDiscovery} />
            )}
          </SkyViewport>
        </div>

        <aside className="sky-game__sidebar">
          <MissionPanel
            mode={state.mode}
            mission={mission}
            target={target}
            book={book}
            difficulty={difficulty}
            hintUsed={state.hintUsed}
            rank={game.rank}
            totalObjects={SKY_OBJECTS.length}
            onMode={actions.setMode}
            onDifficulty={actions.setDifficulty}
            onHint={actions.requestHint}
            onSkip={actions.skipMission}
            onRestart={actions.restartMissions}
          />
          <BadgeShelf earned={game.badges} />
          <Logbook book={book} nickname={state.profile.nickname} onOpen={(obj) => cam.animateTo(obj.az, obj.alt)} onReset={actions.resetLogbook} />
        </aside>
      </div>

      <p className="sky-game__help mono">
        ARRASTRA O USA ← ↑ → ↓ / WASD PARA MOVER · RUEDA O + − PARA ZOOM · ESPACIO PARA IDENTIFICAR · H PISTA
      </p>
      <p className="sky-game__disclaimer">
        Cielo de entrenamiento: las posiciones son ilustrativas y reúnen objetos que en la realidad no se ven juntos ni desde cualquier lugar
        (por ejemplo, la Estrella Polar y la Gran Nube de Magallanes). Los datos de cada objeto sí son reales y llevan enlace a su fuente.
      </p>
    </section>
  );
}
