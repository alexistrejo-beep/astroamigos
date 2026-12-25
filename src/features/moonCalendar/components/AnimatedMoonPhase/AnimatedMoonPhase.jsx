import { useId } from "react";
import { useAnimatedPhase } from "../../hooks/useAnimatedPhase";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { phasePath } from "../../utils/moonGeometry";
import "./AnimatedMoonPhase.css";

const C = 100; // centro del viewBox 200×200
const R = 92;

// Mares principales en posición aproximada (vista con el norte arriba). Ilustrativo, no cartográfico.
const MARIA = [
  { name: "Océano de las Tormentas", cx: 58, cy: 96, rx: 24, ry: 36 },
  { name: "Mar de la Lluvia", cx: 76, cy: 62, rx: 22, ry: 17 },
  { name: "Mar de la Serenidad", cx: 119, cy: 66, rx: 12, ry: 11 },
  { name: "Mar de la Tranquilidad", cx: 129, cy: 92, rx: 15, ry: 12 },
  { name: "Mar de las Crisis", cx: 160, cy: 72, rx: 8, ry: 9 },
  { name: "Mar de la Fecundidad", cx: 150, cy: 113, rx: 9, ry: 12 },
  { name: "Mar de las Nubes", cx: 88, cy: 132, rx: 12, ry: 9 },
];

const percent = (v) => Math.round(v * 100);
const phaseFmt = new Intl.NumberFormat("es", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Luna animada: interpola fase, iluminación, curvatura del terminador y resplandor
 * cada vez que cambian `phase` (0–1) o `illumination` (0–1).
 * hemisphere "south": la Luna se ve girada 180° respecto al hemisferio norte.
 */
export default function AnimatedMoonPhase({ phase, illumination, phaseName, hemisphere = "north", size = 220, showCaption = true }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reduced = useReducedMotion();
  const shown = useAnimatedPhase({ phase, illumination }, { reduced });

  // Dibujo base orientado al hemisferio norte: creciente (fase < 0,5) iluminada a la derecha.
  const litPath = phasePath(shown.illumination, shown.phase < 0.5, C, C, R);

  return (
    <figure
      className={`animated-moon ${reduced ? "animated-moon--still" : ""}`}
      style={{ "--moon-size": `${size}px`, "--glow": shown.illumination.toFixed(3), "--earthshine": (1 - shown.illumination).toFixed(3) }}
    >
      <div className="animated-moon__stage">
        <span className="animated-moon__halo" aria-hidden="true" />
        <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={`${phaseName}, ${percent(illumination)} % iluminada`}>
          <defs>
            <radialGradient id={`lit-${uid}`} cx="0.42" cy="0.36" r="0.75">
              <stop offset="0" stopColor="#fffdf3" />
              <stop offset="0.7" stopColor="#e7e0cb" />
              <stop offset="1" stopColor="#bfb69d" />
            </radialGradient>
            <radialGradient id={`dark-${uid}`} cx="0.5" cy="0.5" r="0.55">
              <stop offset="0" stopColor="#1d2540" />
              <stop offset="1" stopColor="#0c1122" />
            </radialGradient>
            <filter id={`soft-${uid}`} x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation="1.1" />
            </filter>
            <clipPath id={`clip-${uid}`}><path d={litPath} /></clipPath>
          </defs>

          <g className={`animated-moon__disk ${hemisphere === "south" ? "is-south" : ""}`}>
            {/* Cara no iluminada + luz cenicienta (más visible cuanto más fina es la fase) */}
            <circle cx={C} cy={C} r={R} fill={`url(#dark-${uid})`} />
            <g className="animated-moon__earthshine" fill="#8fa3d6">
              <circle cx={C} cy={C} r={R} />
            </g>

            {/* Parte iluminada con terminador suave */}
            <path d={litPath} fill={`url(#lit-${uid})`} filter={`url(#soft-${uid})`} />
            <g clipPath={`url(#clip-${uid})`}>
              <g fill="#8f8875" opacity="0.42">
                {MARIA.map((m) => <ellipse key={m.name} cx={m.cx} cy={m.cy} rx={m.rx} ry={m.ry} />)}
              </g>
              <circle cx="92" cy="160" r="3.5" fill="#fffef6" opacity="0.8" />
              <g stroke="#fffef6" strokeOpacity="0.18" strokeWidth="1">
                <path d="M92 160 L70 196 M92 160 L120 190 M92 160 L60 150 M92 160 L118 140" />
              </g>
            </g>

            <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(220,228,255,.16)" strokeWidth="1.2" />
          </g>
        </svg>
      </div>

      {showCaption && (
        <figcaption className="animated-moon__caption mono" aria-hidden="true">
          <span>{percent(shown.illumination)} %</span>
          <span>fase {phaseFmt.format(shown.phase)}</span>
          <span>{hemisphere === "south" ? "vista sur" : "vista norte"}</span>
        </figcaption>
      )}
    </figure>
  );
}
