import { angleDiff, project, toRad } from "./skyMath";

const hillAltitude = (az) =>
  Math.max(0.4, 1.6 + 1.6 * Math.sin(toRad(az * 3)) + 1.1 * Math.sin(toRad(az * 7 + 20)) + 0.6 * Math.sin(toRad(az * 13)));

const CARDINALS = [["N", 0], ["NE", 45], ["E", 90], ["SE", 135], ["S", 180], ["SO", 225], ["O", 270], ["NO", 315]];

/** Dibuja fondo, Vía Láctea, estrellas, líneas de constelación y horizonte en un canvas 2D. */
export function drawSky(ctx, { viewport, camera, ppd, stars, milkyWay, lines, linePoints }) {
  const { w, h } = viewport;
  ctx.clearRect(0, 0, w, h);

  // Cielo: más claro hacia el horizonte (resplandor tenue)
  const horizonY = project(camera.yaw, 0, camera, viewport, ppd).y;
  const sky = ctx.createLinearGradient(0, horizonY - 90 * ppd, 0, horizonY);
  sky.addColorStop(0, "#02030a");
  sky.addColorStop(0.6, "#060b22");
  sky.addColorStop(1, "#14234f");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Vía Láctea
  for (const b of milkyWay) {
    const p = project(b.az, b.alt, camera, viewport, ppd);
    const r = b.size * ppd;
    if (p.x < -r || p.x > w + r || p.y < -r || p.y > h + r) continue;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(170, 185, 255, ${b.a})`);
    g.addColorStop(1, "rgba(170, 185, 255, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
  }

  // Estrellas de fondo
  const scale = Math.min(1.6, Math.max(0.8, ppd / 10));
  for (const s of stars) {
    if (Math.abs(angleDiff(s.az, camera.yaw)) * ppd > w / 2 + 10) continue;
    const p = project(s.az, s.alt, camera, viewport, ppd);
    if (p.y < -5 || p.y > h + 5) continue;
    ctx.globalAlpha = s.a;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, s.r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Líneas de constelación
  if (lines) {
    ctx.strokeStyle = "rgba(120, 170, 255, 0.35)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    for (const [a, b] of lines) {
      const pa = linePoints[a];
      const pb = linePoints[b];
      if (!pa || !pb) continue;
      const A = project(pa.az, pa.alt, camera, viewport, ppd);
      const B = project(pb.az, pb.alt, camera, viewport, ppd);
      if (Math.abs(A.x - B.x) > w) continue; // evita cruzar al dar la vuelta
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  // Estrellas decorativas brillantes
  for (const s of Object.values(linePoints)) {
    if (!s.decor) continue;
    const p = project(s.az, s.alt, camera, viewport, ppd);
    if (p.x < -10 || p.x > w + 10) continue;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, s.r * 4 * scale);
    g.addColorStop(0, s.color);
    g.addColorStop(0.3, "rgba(200, 220, 255, 0.35)");
    g.addColorStop(1, "rgba(200, 220, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, s.r * 4 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Horizonte con colinas y un pequeño observatorio
  const ground = ctx.createLinearGradient(0, horizonY - 5 * ppd, 0, h);
  ground.addColorStop(0, "#070a16");
  ground.addColorStop(1, "#020309");
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w + 8; x += 8) {
    const az = camera.yaw + (x - w / 2) / ppd;
    ctx.lineTo(x, project(az, hillAltitude(az), camera, viewport, ppd).y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  const dome = project(132, hillAltitude(132) - 0.3, camera, viewport, ppd);
  if (dome.x > -60 && dome.x < w + 60) {
    const r = 2.2 * ppd;
    ctx.fillStyle = "#070a16";
    ctx.fillRect(dome.x - r, dome.y - r * 0.9, r * 2, r * 0.9);
    ctx.beginPath();
    ctx.arc(dome.x, dome.y - r * 0.9, r, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 90, 90, 0.75)"; // luz roja de observación
    ctx.fillRect(dome.x - r * 0.15, dome.y - r * 0.5, r * 0.3, r * 0.3);
  }

  // Puntos cardinales sobre el suelo
  ctx.font = `600 ${Math.round(Math.max(11, Math.min(16, ppd * 1.2)))}px Consolas, monospace`;
  ctx.textAlign = "center";
  for (const [label, az] of CARDINALS) {
    const p = project(az, -3, camera, viewport, ppd);
    if (p.x < -20 || p.x > w + 20) continue;
    ctx.fillStyle = label === "N" ? "rgba(255, 120, 120, 0.8)" : "rgba(140, 160, 210, 0.6)";
    ctx.fillText(label, p.x, p.y);
  }
}
