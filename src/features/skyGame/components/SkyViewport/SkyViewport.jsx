import { useEffect, useMemo, useRef } from "react";
import { CONSTELLATION_LINES, DECOR_STARS } from "../../data/skyObjects";
import { drawSky } from "../../utils/skyRenderer";
import { isOnScreen, objectPixelSize, project } from "../../utils/skyMath";
import { createMilkyWay, createStarfield } from "../../utils/starfield";
import SkyObjectGlyph from "../SkyObjectGlyph/SkyObjectGlyph";
import "./SkyViewport.css";

const STARS = createStarfield();
const MILKY_WAY = createMilkyWay();
const DEEP_SKY = new Set(["galaxy", "nebula", "cloud", "cluster"]);

/**
 * Escena del cielo: canvas para el fondo + botones para los objetos interactivos.
 * Arrastrar mueve la vista; la rueda hace zoom; clic en un objeto lo centra e identifica.
 */
export default function SkyViewport({
  camera, viewport, ppd, objects, discoveredIds, showLines, lockedOn,
  reticleRadius = 44, sizeScale = 1, dimDeepSky = false,
  onResize, onRotate, onZoom, onObjectClick, children,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const drag = useRef(null);

  const linePoints = useMemo(() => {
    const pts = {};
    for (const s of DECOR_STARS) pts[s.id] = { ...s, decor: true };
    for (const o of objects) pts[o.id] = { az: o.az, alt: o.alt };
    return pts;
  }, [objects]);

  // Tamaño del visor
  useEffect(() => {
    const el = wrapRef.current;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) onResize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [onResize]);

  // Dibujo del canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== viewport.w * dpr || canvas.height !== viewport.h * dpr) {
      canvas.width = viewport.w * dpr;
      canvas.height = viewport.h * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSky(ctx, { viewport, camera, ppd, stars: STARS, milkyWay: MILKY_WAY, lines: showLines ? CONSTELLATION_LINES : null, linePoints });
  }, [camera, viewport, ppd, showLines, linePoints]);

  // Rueda = zoom (listener no pasivo para poder prevenir el scroll de la página)
  useEffect(() => {
    const el = wrapRef.current;
    const onWheel = (e) => {
      e.preventDefault();
      onZoom(e.deltaY > 0 ? 1.08 : 0.92);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [onZoom]);

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.moved += Math.abs(dx) + Math.abs(dy);
    if (d.moved > 4 && !wrapRef.current.hasPointerCapture(e.pointerId)) wrapRef.current.setPointerCapture(e.pointerId);
    d.x = e.clientX;
    d.y = e.clientY;
    if (d.moved > 4) onRotate(-dx / ppd, dy / ppd);
  };
  const endDrag = (e) => {
    const d = drag.current;
    if (!d) return;
    if (wrapRef.current.hasPointerCapture?.(e.pointerId)) wrapRef.current.releasePointerCapture(e.pointerId);
    // Mantener la marca de arrastre un instante para que el clic posterior no identifique por error
    setTimeout(() => { if (drag.current === d) drag.current = null; }, 0);
  };

  const handleObjectClick = (obj) => {
    if (drag.current && drag.current.moved > 4) return;
    onObjectClick(obj);
  };

  return (
    <div
      ref={wrapRef}
      className="sky-viewport"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <canvas ref={canvasRef} className="sky-viewport__canvas" style={{ width: viewport.w, height: viewport.h }} aria-hidden="true" />

      <div className="sky-viewport__objects">
        {objects.map((obj) => {
          const p = project(obj.az, obj.alt, camera, viewport, ppd);
          if (!isOnScreen(p, viewport, 120)) return null;
          const size = objectPixelSize(obj, ppd, sizeScale);
          const faint = dimDeepSky && DEEP_SKY.has(obj.glyph);
          const known = discoveredIds.has(obj.id);
          return (
            <button
              key={obj.id}
              type="button"
              className={`sky-object ${faint ? "sky-object--faint" : ""} ${known ? "sky-object--known" : ""} ${lockedOn === obj.id ? "sky-object--locked" : ""}`}
              style={{ transform: `translate(${p.x - size / 2}px, ${p.y - size / 2}px)`, width: size, height: size }}
              onClick={() => handleObjectClick(obj)}
              aria-label={known ? `Centrar ${obj.name}` : "Centrar objeto celeste sin identificar"}
            >
              <SkyObjectGlyph glyph={obj.glyph} color={obj.color} size={size} />
              {known && <span className="sky-object__label mono">{obj.name}</span>}
            </button>
          );
        })}
      </div>

      <div className={`sky-reticle ${lockedOn ? "sky-reticle--locked" : ""}`} style={{ width: reticleRadius * 2, height: reticleRadius * 2 }} aria-hidden="true">
        <span /><span /><span /><span />
      </div>

      {children}
    </div>
  );
}
