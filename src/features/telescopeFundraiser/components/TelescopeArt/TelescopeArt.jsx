import { useId } from "react";
import "./TelescopeArt.css";

/**
 * Ilustración vectorial de un telescopio (refractor con trípode o reflector Dobson).
 * variant="sketch": boceto de plano (solo líneas). variant="color": ilustración terminada.
 * Las piezas están agrupadas (base → tubo → óptica) de abajo hacia arriba, así la revelación
 * progresiva "arma" el telescopio en orden.
 */
export default function TelescopeArt({ art = "refractor", variant = "color", className = "" }) {
  const uid = useId().replace(/:/g, "");
  const sketch = variant === "sketch";
  const g = (name) => `url(#${uid}-${name})`;

  /** Relleno y trazo según la variante. */
  const paint = (fill, stroke = "#0b1226", width = 1.6) =>
    sketch
      ? { fill: "none", stroke: "#8fb4ff", strokeWidth: 1.4, strokeDasharray: "5 4", vectorEffect: "non-scaling-stroke" }
      : { fill, stroke, strokeWidth: width };

  return (
    <svg className={`telescope-art telescope-art--${variant} ${className}`} viewBox="0 0 320 320" role="img" aria-hidden="true" focusable="false">
      {!sketch && (
        <defs>
          <linearGradient id={`${uid}-tube`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f7ff" />
            <stop offset=".55" stopColor="#c9d4ea" />
            <stop offset="1" stopColor="#8796b8" />
          </linearGradient>
          <linearGradient id={`${uid}-tubeDark`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a4f86" />
            <stop offset=".5" stopColor="#243566" />
            <stop offset="1" stopColor="#141f40" />
          </linearGradient>
          <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d79a5a" />
            <stop offset="1" stopColor="#8c5a2b" />
          </linearGradient>
          <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5d6780" />
            <stop offset=".5" stopColor="#aeb8cf" />
            <stop offset="1" stopColor="#4a5368" />
          </linearGradient>
          <radialGradient id={`${uid}-glass`} cx=".35" cy=".35" r=".8">
            <stop offset="0" stopColor="#bfe3ff" />
            <stop offset=".45" stopColor="#3f7fd6" />
            <stop offset="1" stopColor="#0b1b44" />
          </radialGradient>
          <radialGradient id={`${uid}-glow`} cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#ffd88a" stopOpacity=".9" />
            <stop offset="1" stopColor="#ffd88a" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}

      {/* Sombra en el suelo */}
      <ellipse cx="160" cy="302" rx="92" ry="9" {...(sketch ? paint() : { fill: "rgba(0,0,0,.45)" })} />

      {art === "dobson" ? (
        <>
          {/* BASE: caja balancín de madera */}
          <g className="telescope-art__part" data-part="base">
            <ellipse cx="160" cy="294" rx="64" ry="8" {...paint(g("wood"), "#5b3a1b")} />
            <path d="M104 292 L118 214 L202 214 L216 292 Z" {...paint(g("wood"), "#5b3a1b")} />
            <path d="M118 214 L132 214 L124 292 L104 292 Z" {...paint("#a96f3a", "#5b3a1b", 1)} opacity={sketch ? 1 : 0.9} />
            <path d="M140 292 Q160 250 180 292" {...paint("#5e3c1d", "#5b3a1b", 1)} />
          </g>
          {/* TUBO: reflector grande inclinado */}
          <g className="telescope-art__part" data-part="tube" transform="rotate(-38 160 214)">
            <rect x="38" y="186" width="252" height="56" rx="8" {...paint(g("tubeDark"), "#0b1226")} />
            <rect x="38" y="186" width="252" height="10" rx="5" {...(sketch ? paint() : { fill: "rgba(255,255,255,.16)" })} />
            <rect x="120" y="182" width="12" height="64" rx="3" {...paint(g("metal"), "#2a3248", 1)} />
            <rect x="186" y="182" width="12" height="64" rx="3" {...paint(g("metal"), "#2a3248", 1)} />
            <circle cx="160" cy="214" r="15" {...paint(g("metal"), "#2a3248")} />
            <ellipse cx="290" cy="214" rx="7" ry="28" {...paint("#060a18", "#0b1226")} />
          </g>
          {/* ÓPTICA: enfocador, ocular y buscador */}
          <g className="telescope-art__part" data-part="optics" transform="rotate(-38 160 214)">
            <rect x="250" y="166" width="18" height="22" rx="3" {...paint(g("metal"), "#2a3248", 1)} />
            <rect x="253" y="150" width="12" height="18" rx="2" {...paint("#1b2236", "#0b1226", 1)} />
            <rect x="196" y="166" width="54" height="10" rx="4" {...paint(g("tube"), "#2a3248", 1)} />
            <rect x="206" y="174" width="5" height="12" {...paint("#2a3248", "#0b1226", 1)} />
            <rect x="236" y="174" width="5" height="12" {...paint("#2a3248", "#0b1226", 1)} />
            <ellipse cx="250" cy="171" rx="2" ry="5" {...paint(g("glass"), "#0b1226", 0.8)} />
          </g>
        </>
      ) : art === "reflector" ? (
        <>
          {/* BASE: trípode con montura ecuatorial y contrapeso */}
          <g className="telescope-art__part" data-part="base">
            <path d="M160 190 L170 298" {...paint("none", "#4a5368", 6)} strokeLinecap="round" />
            <path d="M160 190 L94 300" {...paint("none", g("metal"), 7)} strokeLinecap="round" />
            <path d="M160 190 L226 300" {...paint("none", g("metal"), 7)} strokeLinecap="round" />
            <path d="M124 254 L196 254 L166 264 Z" {...paint("#3a4560", "#1b2236", 1)} />
            <rect x="146" y="172" width="28" height="22" rx="5" {...paint(g("metal"), "#2a3248")} />
            <path d="M160 178 L132 222" {...paint("none", "#aeb8cf", 4)} strokeLinecap="round" />
            <rect x="120" y="218" width="22" height="16" rx="4" transform="rotate(-57 131 226)" {...paint(g("metal"), "#2a3248", 1)} />
          </g>
          {/* TUBO: reflector newtoniano (tubo ancho y oscuro) */}
          <g className="telescope-art__part" data-part="tube" transform="rotate(-28 160 166)">
            <rect x="52" y="142" width="230" height="48" rx="6" {...paint(g("tubeDark"), "#0b1226")} />
            <rect x="52" y="142" width="230" height="9" rx="4" {...(sketch ? paint() : { fill: "rgba(255,255,255,.16)" })} />
            <rect x="44" y="148" width="12" height="36" rx="3" {...paint(g("metal"), "#2a3248", 1)} />
            <rect x="116" y="138" width="11" height="56" rx="3" {...paint(g("metal"), "#2a3248", 1)} />
            <rect x="186" y="138" width="11" height="56" rx="3" {...paint(g("metal"), "#2a3248", 1)} />
            <ellipse cx="282" cy="166" rx="6" ry="24" {...paint("#060a18", "#0b1226")} />
          </g>
          {/* ÓPTICA: enfocador cerca de la boca, ocular y buscador */}
          <g className="telescope-art__part" data-part="optics" transform="rotate(-28 160 166)">
            <rect x="246" y="124" width="18" height="20" rx="3" {...paint(g("metal"), "#2a3248", 1)} />
            <rect x="249" y="108" width="12" height="18" rx="2" {...paint("#1b2236", "#0b1226", 1)} />
            <rect x="247" y="104" width="16" height="6" rx="2" {...paint("#d6a24a", "#6b4a12", 1)} />
            <rect x="170" y="124" width="52" height="9" rx="4" {...paint(g("tube"), "#5d6780", 1)} />
            <rect x="180" y="132" width="4" height="11" {...paint("#2a3248", "#0b1226", 1)} />
            <rect x="210" y="132" width="4" height="11" {...paint("#2a3248", "#0b1226", 1)} />
            <ellipse cx="222" cy="128.5" rx="1.8" ry="4.5" {...paint(g("glass"), "#0b1226", 0.8)} />
          </g>
        </>
      ) : (
        <>
          {/* BASE: trípode, bandeja y cabeza de montura */}
          <g className="telescope-art__part" data-part="base">
            <path d="M160 186 L170 298" {...paint("none", "#4a5368", 6)} strokeLinecap="round" />
            <path d="M160 186 L94 300" {...paint("none", g("metal"), 7)} strokeLinecap="round" />
            <path d="M160 186 L226 300" {...paint("none", g("metal"), 7)} strokeLinecap="round" />
            <path d="M124 252 L196 252 L166 262 Z" {...paint("#3a4560", "#1b2236", 1)} />
            <rect x="144" y="166" width="32" height="24" rx="5" {...paint(g("metal"), "#2a3248")} />
            <circle cx="182" cy="178" r="5" {...paint("#d6a24a", "#6b4a12", 1)} />
          </g>
          {/* TUBO: refractor con parasol */}
          <g className="telescope-art__part" data-part="tube" transform="rotate(-28 160 166)">
            <rect x="60" y="153" width="190" height="26" rx="6" {...paint(g("tube"), "#5d6780")} />
            <rect x="244" y="146" width="48" height="40" rx="6" {...paint(g("tube"), "#5d6780")} />
            <rect x="96" y="150" width="10" height="32" rx="2" {...paint("#d6a24a", "#6b4a12", 1)} />
            <rect x="196" y="150" width="10" height="32" rx="2" {...paint("#d6a24a", "#6b4a12", 1)} />
            <rect x="60" y="153" width="190" height="6" rx="3" {...(sketch ? paint() : { fill: "rgba(255,255,255,.55)" })} />
          </g>
          {/* ÓPTICA: lente, enfocador, diagonal, ocular y buscador */}
          <g className="telescope-art__part" data-part="optics" transform="rotate(-28 160 166)">
            <ellipse cx="292" cy="166" rx="5" ry="18" {...paint(g("glass"), "#0b1226")} />
            <rect x="36" y="157" width="26" height="18" rx="3" {...paint(g("metal"), "#2a3248", 1)} />
            <rect x="26" y="136" width="14" height="26" rx="3" {...paint("#1b2236", "#0b1226", 1)} />
            <rect x="24" y="130" width="18" height="8" rx="2" {...paint("#d6a24a", "#6b4a12", 1)} />
            <rect x="146" y="134" width="58" height="9" rx="4" {...paint(g("tube"), "#5d6780", 1)} />
            <rect x="156" y="142" width="4" height="12" {...paint("#2a3248", "#0b1226", 1)} />
            <rect x="190" y="142" width="4" height="12" {...paint("#2a3248", "#0b1226", 1)} />
            <ellipse cx="204" cy="138.5" rx="1.8" ry="4.5" {...paint(g("glass"), "#0b1226", 0.8)} />
          </g>
        </>
      )}

      {/* Destello en la lente o la boca del tubo (solo en color) */}
      {!sketch && <circle className="telescope-art__glint" cx={art === "dobson" ? 262 : art === "reflector" ? 266 : 277} cy={art === "dobson" ? 134 : art === "reflector" ? 110 : 104} r="30" fill={g("glow")} />}
    </svg>
  );
}
