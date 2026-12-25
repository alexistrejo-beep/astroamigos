import { useCallback, useEffect, useRef, useState } from "react";
import { createProjection, clamp, normalizeAzimuth, COMPASS_POINTS } from "../../utils/skyCoordinates";
import "./SkyDomeCanvas.css";

const RAD = Math.PI / 180;
const HIT_RADIUS_PX = 16;
const DSO_COLOR = "#9fc3ff";
const CUSTOM_COLOR = "#7ff0d0";
const MARK_COLOR = "#e9bb5a";

/* ───────────── Ayudas de dibujo ───────────── */

function skyColors(sunAlt) {
  const s = Number.isFinite(sunAlt) ? sunAlt : -30;
  if (s > 0) return ["#3d73b8", "#1f4a86"];
  if (s > -6) return ["#26437a", "#121f45"];
  if (s > -12) return ["#142450", "#0a1330"];
  if (s > -18) return ["#0b1636", "#060c22"];
  return ["#081128", "#03060f"];
}

function starVisibility(sunAlt) {
  if (!Number.isFinite(sunAlt) || sunAlt < -18) return 1;
  if (sunAlt > 0) return 0.12;
  return clamp(0.25 + (-sunAlt / 18) * 0.75, 0.25, 1);
}

function circleFrom3(a, b, c) {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 1e-6) return null;
  const a2 = a.x * a.x + a.y * a.y; const b2 = b.x * b.x + b.y * b.y; const c2 = c.x * c.x + c.y * c.y;
  const x = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
  const y = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
  const r = Math.hypot(a.x - x, a.y - y);
  return r > 2e5 ? null : { x, y, r };
}

/** Rellena el suelo: en proyección estereográfica el horizonte es un círculo (o una recta). */
function drawGround(ctx, proj, view, width, height, sunAlt) {
  const p1 = proj.project(view.az, 0);
  const p2 = proj.project(view.az + 90, 0);
  const p3 = proj.project(view.az - 90, 0);
  const test = proj.project(view.az, clamp(view.alt - 60, -89, -5));
  const circle = circleFrom3(p1, p2, p3);
  const day = Number.isFinite(sunAlt) && sunAlt > -6;
  const groundFill = day ? "rgba(26,34,30,.96)" : "rgba(6,10,14,.95)";

  ctx.save();
  ctx.beginPath();
  if (circle) {
    const inside = Math.hypot(test.x - circle.x, test.y - circle.y) < circle.r;
    if (!inside) ctx.rect(-10, -10, width + 20, height + 20);
    ctx.moveTo(circle.x + circle.r, circle.y);
    ctx.arc(circle.x, circle.y, circle.r, 0, Math.PI * 2);
    ctx.fillStyle = groundFill;
    ctx.fill("evenodd");
    ctx.beginPath();
    ctx.arc(circle.x, circle.y, circle.r, 0, Math.PI * 2);
  } else {
    // Horizonte recto (mira en altura 0): semiplano del lado del punto de prueba.
    const dx = p3.x - p2.x; const dy = p3.y - p2.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len; const uy = dy / len;
    let nx = -uy; let ny = ux;
    if ((test.x - p2.x) * nx + (test.y - p2.y) * ny < 0) { nx = -nx; ny = -ny; }
    const far = 1e5;
    ctx.moveTo(p2.x - ux * far, p2.y - uy * far);
    ctx.lineTo(p2.x + ux * far, p2.y + uy * far);
    ctx.lineTo(p2.x + ux * far + nx * far, p2.y + uy * far + ny * far);
    ctx.lineTo(p2.x - ux * far + nx * far, p2.y - uy * far + ny * far);
    ctx.closePath();
    ctx.fillStyle = groundFill;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p2.x - ux * far, p2.y - uy * far);
    ctx.lineTo(p2.x + ux * far, p2.y + uy * far);
  }
  ctx.strokeStyle = "rgba(213,168,75,.75)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawPolyline(ctx, proj, points, width) {
  let open = false;
  let last = null;
  ctx.beginPath();
  for (const [az, alt] of points) {
    const p = proj.project(az, alt);
    if (p.depth < -0.45 || (last && Math.hypot(p.x - last.x, p.y - last.y) > width)) { open = false; last = null; continue; }
    if (!open) { ctx.moveTo(p.x, p.y); open = true; } else ctx.lineTo(p.x, p.y);
    last = p;
  }
  ctx.stroke();
}

function drawGrid(ctx, proj, width) {
  ctx.save();
  ctx.strokeStyle = "rgba(120,170,255,.16)";
  ctx.lineWidth = 1;
  for (const alt of [15, 30, 45, 60, 75]) {
    drawPolyline(ctx, proj, Array.from({ length: 121 }, (_, i) => [i * 3, alt]), width);
  }
  for (let az = 0; az < 360; az += 30) {
    drawPolyline(ctx, proj, Array.from({ length: 31 }, (_, i) => [az, i * 3]), width);
  }
  ctx.restore();
}

function drawCardinals(ctx, proj) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  COMPASS_POINTS.forEach((label, index) => {
    const p = proj.project(index * 45, -1.5);
    if (!p.visible || p.depth < 0) return;
    const major = index % 2 === 0;
    ctx.font = `${major ? 700 : 500} ${major ? 15 : 12}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = label === "N" ? "#ff9e9e" : major ? "#f1d189" : "rgba(241,209,137,.75)";
    ctx.fillText(label, p.x, p.y + 4);
  });
  ctx.restore();
}

const starRadius = (mag, fov) => clamp(3.7 - 0.62 * (mag ?? 3), 0.7, 6.5) * clamp(Math.sqrt(90 / fov), 0.85, 2.1);

function drawDsoSymbol(ctx, item, x, y, size) {
  ctx.beginPath();
  switch (item.category) {
    case "Cúmulo abierto":
      ctx.setLineDash([2, 2]);
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      return;
    case "Cúmulo globular":
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.moveTo(x - size, y); ctx.lineTo(x + size, y);
      ctx.moveTo(x, y - size); ctx.lineTo(x, y + size);
      ctx.stroke();
      return;
    case "Galaxia":
      ctx.ellipse(x, y, size * 1.35, size * 0.6, -0.5, 0, Math.PI * 2);
      ctx.stroke();
      return;
    case "Nebulosa":
      if (typeof ctx.roundRect === "function") ctx.roundRect(x - size, y - size, size * 2, size * 2, 3);
      else ctx.rect(x - size, y - size, size * 2, size * 2);
      ctx.stroke();
      return;
    default:
      ctx.moveTo(x, y - size); ctx.lineTo(x + size, y); ctx.lineTo(x, y + size); ctx.lineTo(x - size, y); ctx.closePath();
      ctx.stroke();
  }
}

function drawBrackets(ctx, x, y, r, color) {
  const s = r + 7; const l = 6;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    ctx.moveTo(x + sx * s, y + sy * (s - l));
    ctx.lineTo(x + sx * s, y + sy * s);
    ctx.lineTo(x + sx * (s - l), y + sy * s);
  }
  ctx.stroke();
  ctx.restore();
}

function drawReticle(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = "rgba(233,187,90,.9)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.moveTo(cx + dx * 19, cy + dy * 19);
    ctx.lineTo(cx + dx * 30, cy + dy * 30);
  }
  ctx.stroke();
  ctx.fillStyle = "rgba(233,187,90,.9)";
  ctx.beginPath();
  ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ───────────── Escena completa ───────────── */

function drawScene(ctx, { width, height, scene, view, options, selectedKey, markedKeys, reticleKey }) {
  const proj = createProjection(view, width, height);
  const sunAlt = scene?.sun?.alt;
  const [inner, outer] = skyColors(sunAlt);
  const gradient = ctx.createRadialGradient(width / 2, height * 0.9, 10, width / 2, height / 2, Math.max(width, height));
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const hits = [];
  if (!scene) return { proj, hits };
  const starAlpha = starVisibility(sunAlt);
  const showBelow = options.below;
  const hiddenByGround = (alt) => !showBelow && alt < -0.5;

  if (options.grid) drawGrid(ctx, proj, width);

  // Fondo de estrellas tenues (decorativo, no seleccionable).
  ctx.save();
  for (const item of scene.decor) {
    if (hiddenByGround(item.alt)) continue;
    const p = proj.project(item.az, item.alt);
    if (!p.visible) continue;
    ctx.globalAlpha = starAlpha * clamp(1.05 - (item.mag - 3.8) / 3, 0.15, 0.7);
    ctx.fillStyle = "#dfe8ff";
    ctx.fillRect(p.x, p.y, item.mag < 4.6 ? 1.4 : 1, item.mag < 4.6 ? 1.4 : 1);
  }
  ctx.restore();

  if (options.lines) {
    ctx.save();
    ctx.strokeStyle = `rgba(120,170,255,${0.42 * Math.max(starAlpha, 0.4)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const line of scene.lines) {
      if (hiddenByGround(line.a.alt) && hiddenByGround(line.b.alt)) continue;
      const a = proj.project(line.a.az, line.a.alt);
      const b = proj.project(line.b.az, line.b.alt);
      if (a.depth < -0.2 || b.depth < -0.2 || (!a.visible && !b.visible)) continue;
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
    if (options.labels) {
      ctx.font = "italic 500 11px Inter, system-ui, sans-serif";
      ctx.fillStyle = "rgba(150,185,245,.55)";
      ctx.textAlign = "center";
      for (const label of scene.labels) {
        if (hiddenByGround(label.alt)) continue;
        const p = proj.project(label.az, label.alt);
        if (p.visible && p.depth > 0) ctx.fillText(label.name.toUpperCase(), p.x, p.y);
      }
    }
    ctx.restore();
  }

  // Orden de dibujo: cielo profundo → estrellas → planetas/Sol (los más brillantes encima).
  const order = { dso: 0, custom: 1, star: 2, planet: 3, sun: 4 };
  const sorted = [...scene.objects].sort((a, b) => order[a.kind] - order[b.kind] || (b.mag ?? 9) - (a.mag ?? 9));
  const fov = view.fov;

  for (const item of sorted) {
    if (hiddenByGround(item.alt)) continue;
    const p = proj.project(item.az, item.alt);
    if (!p.visible || p.depth < -0.1) continue;
    const below = item.alt < 0;
    let r = 3;
    ctx.save();
    ctx.globalAlpha = below ? 0.35 : 1;

    if (item.kind === "star") {
      r = starRadius(item.mag, fov);
      ctx.globalAlpha *= clamp(starAlpha + (item.mag < 1 ? 0.25 : 0), 0, 1);
      if (item.mag < 1.6) {
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.2);
        glow.addColorStop(0, `${item.color}aa`);
        glow.addColorStop(1, `${item.color}00`);
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      const labelLimit = fov < 30 ? 3.5 : fov < 60 ? 2.3 : 1.3;
      if (options.labels && item.mag <= labelLimit) {
        ctx.font = "500 11px Inter, system-ui, sans-serif";
        ctx.fillStyle = "rgba(230,238,255,.85)";
        ctx.fillText(item.name, p.x + r + 4, p.y - r - 2);
      }
    } else if (item.kind === "dso" || item.kind === "custom") {
      r = clamp(5 * Math.sqrt(90 / fov), 4, 11);
      ctx.globalAlpha *= Math.max(starAlpha, 0.35);
      ctx.strokeStyle = item.kind === "custom" ? CUSTOM_COLOR : DSO_COLOR;
      ctx.lineWidth = 1.3;
      if (item.kind === "custom") {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x, p.y + r); ctx.lineTo(p.x - r, p.y); ctx.closePath();
        ctx.stroke();
      } else drawDsoSymbol(ctx, item, p.x, p.y, r);
      if (options.labels && (fov < 75 || item.kind === "custom" || (item.mag ?? 9) < 4.5)) {
        ctx.font = "600 10px Inter, system-ui, sans-serif";
        ctx.fillStyle = item.kind === "custom" ? CUSTOM_COLOR : "rgba(170,200,255,.85)";
        ctx.fillText(item.code, p.x + r + 3, p.y + 3);
      }
    } else {
      // Sol y planetas.
      const apparent = item.kind === "sun" ? (0.26 * RAD) * proj.scale * 2 : 0;
      r = item.kind === "sun" ? Math.max(9, apparent) : clamp(3.4 - 0.35 * (item.mag ?? 1), 2.6, 5.5) * clamp(Math.sqrt(90 / fov), 1, 2);
      if (item.kind === "sun") {
        const glow = ctx.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, r * 4);
        glow.addColorStop(0, "rgba(255,226,140,.65)");
        glow.addColorStop(1, "rgba(255,226,140,0)");
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      if (item.kind === "planet") {
        ctx.strokeStyle = "rgba(255,255,255,.35)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 2.5, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.fillStyle = item.color;
      ctx.fillText(item.name, p.x + r + 5, p.y - r);
    }
    ctx.restore();

    if (markedKeys.has(item.key)) {
      ctx.save();
      ctx.strokeStyle = MARK_COLOR;
      ctx.fillStyle = MARK_COLOR;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); // banderín
      ctx.moveTo(p.x + r + 3, p.y - r - 3);
      ctx.lineTo(p.x + r + 3, p.y - r - 15);
      ctx.lineTo(p.x + r + 11, p.y - r - 11);
      ctx.lineTo(p.x + r + 3, p.y - r - 8);
      ctx.fill();
      ctx.restore();
    }
    if (item.key === reticleKey && item.key !== selectedKey) {
      ctx.save();
      ctx.strokeStyle = "rgba(233,187,90,.55)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 9, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (item.key === selectedKey) drawBrackets(ctx, p.x, p.y, r, "#cfe0ff");
    hits.push({ key: item.key, x: p.x, y: p.y, r });
  }

  drawGround(ctx, proj, view, width, height, sunAlt);
  drawCardinals(ctx, proj);
  drawReticle(ctx, proj.cx, proj.cy);
  return { proj, hits };
}

/* ───────────── Componente ───────────── */

/**
 * Bóveda celeste interactiva: arrastrar para mover la mira, rueda / pellizco para zoom,
 * clic para seleccionar, teclado (flechas, + / −, Enter marca el objeto bajo la mira).
 */
export default function SkyDomeCanvas({
  scene, view, onPan, onZoom, onSelect, onMarkReticle, selectedKey, markedKeys, reticleKey, options, status, error,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const frameRef = useRef({ proj: null, hits: [] });
  const pointersRef = useRef(new Map());
  const gestureRef = useRef({ moved: 0, pinch: 0 });

  useEffect(() => {
    const element = wrapRef.current;
    if (!element) return undefined;
    const update = () => {
      const rect = element.getBoundingClientRect();
      setSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
    };
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.("2d");
    if (!ctx || !size.width || !size.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== size.width * dpr || canvas.height !== size.height * dpr) {
      canvas.width = size.width * dpr;
      canvas.height = size.height * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    try {
      frameRef.current = drawScene(ctx, {
        width: size.width, height: size.height, scene, view, options,
        selectedKey, markedKeys: markedKeys ?? new Set(), reticleKey,
      });
    } catch (drawError) {
      console.error("[AstroAmigos · Mi Cielo] Error al dibujar la bóveda", drawError);
    }
  }, [scene, view, options, selectedKey, markedKeys, reticleKey, size]);

  // Rueda: zoom (listener no pasivo para poder evitar el scroll de la página).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      onZoom?.(Math.exp(event.deltaY * 0.0012));
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [onZoom]);

  const degPerPx = () => {
    const scale = frameRef.current.proj?.scale;
    return scale ? (1 / scale) / RAD : view.fov / Math.max(size.width, 1);
  };

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    gestureRef.current.moved = 0;
    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      gestureRef.current.pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };

  const handlePointerMove = (event) => {
    const pointers = pointersRef.current;
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const current = { x: event.clientX, y: event.clientY };
    pointers.set(event.pointerId, current);
    if (pointers.size === 1) {
      const dx = current.x - previous.x;
      const dy = current.y - previous.y;
      gestureRef.current.moved += Math.abs(dx) + Math.abs(dy);
      const k = degPerPx();
      // Arrastrar el cielo: a la derecha → la mira gira hacia el acimut menor.
      onPan?.(-dx * k, dy * k);
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (gestureRef.current.pinch > 0) onZoom?.(gestureRef.current.pinch / distance);
      gestureRef.current.pinch = distance;
      gestureRef.current.moved += 10;
    }
  };

  const handlePointerUp = (event) => {
    const wasTap = pointersRef.current.size === 1 && gestureRef.current.moved < 6;
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) gestureRef.current.pinch = 0;
    if (!wasTap) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    let best = null;
    let bestDistance = Infinity;
    for (const hit of frameRef.current.hits) {
      const distance = Math.hypot(hit.x - x, hit.y - y);
      if (distance < Math.max(HIT_RADIUS_PX, hit.r + 6) && distance < bestDistance) { best = hit; bestDistance = distance; }
    }
    onSelect?.(best?.key ?? null);
  };

  const handleKeyDown = useCallback((event) => {
    const step = Math.max(1, view.fov / 18);
    const actions = {
      ArrowLeft: () => onPan?.(-step, 0),
      ArrowRight: () => onPan?.(step, 0),
      ArrowUp: () => onPan?.(0, step),
      ArrowDown: () => onPan?.(0, -step),
      "+": () => onZoom?.(0.85),
      "=": () => onZoom?.(0.85),
      "-": () => onZoom?.(1.18),
      Enter: () => onMarkReticle?.(),
      Escape: () => onSelect?.(null),
    };
    const action = actions[event.key];
    if (action) { event.preventDefault(); action(); }
  }, [view.fov, onPan, onZoom, onMarkReticle, onSelect]);

  return (
    <div className="sky-dome" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        className="sky-dome__canvas"
        style={{ width: size.width || "100%", height: size.height || "100%" }}
        tabIndex={0}
        role="application"
        aria-roledescription="mapa celeste interactivo"
        aria-label={`Bóveda celeste. Mira en acimut ${Math.round(normalizeAzimuth(view.az))} grados, altura ${Math.round(view.alt)} grados. Arrastrá o usá las flechas para mover, rueda o + y − para zoom, Enter para marcar el objeto bajo la mira.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      />
      {status === "error" && <div className="sky-dome__overlay sky-dome__overlay--error" role="alert">{error || "No se pudo calcular el cielo."}</div>}
      {status === "idle" && <div className="sky-dome__overlay">Elegí una ubicación para ver tu cielo.</div>}
      {status === "empty" && <div className="sky-dome__overlay">No hay objetos para mostrar con estos filtros.</div>}
    </div>
  );
}
