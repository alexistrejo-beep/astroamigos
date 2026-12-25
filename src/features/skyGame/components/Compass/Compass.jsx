import { angleDiff, COMPASS_POINTS, directionLabel } from "../../utils/skyMath";
import "./Compass.css";

const SPAN = 180; // grados visibles en la cinta de la brújula
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const pos = (az, yaw) => 50 + (angleDiff(az, yaw) / SPAN) * 100;

/**
 * Brújula inferior sincronizada con la vista: cinta con N, NE, E, SE, S, SO, O, NO,
 * cono del campo de visión, rosa giratoria y marcador del objetivo cuando se pide pista.
 */
export default function Compass({ yaw, fovX, targetAz, onTurnTo }) {
  const heading = Math.round(yaw) % 360;
  const coneWidth = Math.min(100, (fovX / SPAN) * 100);
  let target = null;
  if (targetAz != null) {
    const p = pos(targetAz, yaw);
    target = p < 2 ? { side: "left" } : p > 98 ? { side: "right" } : { left: p };
  }

  return (
    <div className="compass" role="group" aria-label={`Brújula: mirando al ${directionLabel(yaw)}, ${heading} grados`}>
      <div className="compass__rose" aria-hidden="true">
        <svg viewBox="0 0 60 60" width="54" height="54">
          <circle cx="30" cy="30" r="28" fill="rgba(5,8,22,.85)" stroke="rgba(160,181,224,.3)" />
          <g transform={`rotate(${-yaw} 30 30)`}>
            <path d="M30 6 L34 30 L30 27 L26 30Z" fill="#ff6b6b" />
            <path d="M30 54 L34 30 L30 33 L26 30Z" fill="#8a97b8" />
            <text x="30" y="16" textAnchor="middle" fontSize="7" fill="#ffb3b3" fontFamily="Consolas, monospace">N</text>
          </g>
          <path d="M30 2 L33 8 L27 8Z" fill="#78aaff" />
        </svg>
      </div>

      <div className="compass__tape">
        <div className="compass__cone" style={{ width: `${coneWidth}%` }} aria-hidden="true" />
        {TICKS.map((az) => {
          const left = pos(az, yaw);
          if (left < -2 || left > 102) return null;
          const isPoint = az % 45 === 0;
          return isPoint ? (
            <button
              key={az}
              type="button"
              className={`compass__label mono ${az === 0 ? "compass__label--north" : ""}`}
              style={{ left: `${left}%` }}
              onClick={() => onTurnTo(az)}
              aria-label={`Girar la vista hacia ${COMPASS_POINTS[az / 45]}`}
            >
              {COMPASS_POINTS[az / 45]}
            </button>
          ) : (
            <span key={az} className={`compass__tick ${az % 15 === 0 ? "compass__tick--mid" : ""}`} style={{ left: `${left}%` }} aria-hidden="true" />
          );
        })}

        {target?.left != null && <span className="compass__target" style={{ left: `${target.left}%` }} title="Dirección del objetivo" />}
        {target?.side && <span className={`compass__target-arrow compass__target-arrow--${target.side}`}>{target.side === "left" ? "◀ objetivo" : "objetivo ▶"}</span>}
        <span className="compass__needle" aria-hidden="true" />
      </div>

      <div className="compass__readout mono" aria-live="polite">
        <strong>{directionLabel(yaw)}</strong>
        <span>{String(heading).padStart(3, "0")}°</span>
      </div>
    </div>
  );
}
