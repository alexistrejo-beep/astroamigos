import { useId } from "react";
import "./TelescopeIllustration.css";

/* Estrellas fijas del fondo (deterministas, sin Math.random). */
const STARS = [
  [18, 22, 1.2], [52, 160, 0.9], [74, 40, 0.7], [96, 182, 1.1], [130, 18, 0.8], [168, 172, 0.7],
  [205, 30, 1.3], [238, 186, 0.8], [262, 52, 0.9], [296, 140, 1.2], [304, 20, 0.7], [282, 98, 0.6],
  [30, 110, 0.6], [150, 96, 0.5], [224, 120, 0.5], [110, 128, 0.6],
];

function Hubble({ uid }) {
  return (
    <g transform="rotate(-12 160 100)">
      <defs>
        <linearGradient id={`${uid}-silver`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f7fc" /><stop offset=".45" stopColor="#b9c3d6" /><stop offset="1" stopColor="#6c7891" />
        </linearGradient>
        <linearGradient id={`${uid}-panel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3d5fa8" /><stop offset="1" stopColor="#1b2a55" />
        </linearGradient>
      </defs>
      {[48, 128].map((y) => (
        <g key={y}>
          <line x1="165" y1={y === 48 ? 70 : 128} x2="165" y2={y === 48 ? 62 : 136} stroke="#9aa6bf" strokeWidth="2" />
          <rect x="120" y={y === 48 ? 30 : 136} width="90" height="32" fill={`url(#${uid}-panel)`} stroke="#8fb0ff" strokeWidth=".8" />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={120 + i * 18} y1={y === 48 ? 30 : 136} x2={120 + i * 18} y2={y === 48 ? 62 : 168} stroke="#8fb0ff" strokeOpacity=".4" strokeWidth=".6" />)}
          <line x1="120" y1={y === 48 ? 46 : 152} x2="210" y2={y === 48 ? 46 : 152} stroke="#8fb0ff" strokeOpacity=".4" strokeWidth=".6" />
        </g>
      ))}
      <rect x="92" y="70" width="150" height="58" rx="8" fill={`url(#${uid}-silver)`} />
      <rect x="200" y="74" width="54" height="50" rx="6" fill={`url(#${uid}-silver)`} opacity=".9" />
      {[118, 146, 174].map((x) => <line key={x} x1={x} y1="70" x2={x} y2="128" stroke="#7d889f" strokeWidth="1" />)}
      <ellipse cx="92" cy="99" rx="10" ry="29" fill="#1a2238" stroke="#d7deeb" strokeWidth="2" />
      <path d="M92 70 L70 58 L66 66 L86 76 Z" fill="#c9d1df" stroke="#7d889f" strokeWidth=".8" />
    </g>
  );
}

function hexPoints(cx, cy, r) {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 180) * (60 * i - 90);
    return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
}

/* Anillos 1 y 2 de una cuadrícula hexagonal: 6 + 12 = 18 segmentos, como el espejo de Webb. */
const WEBB_SEGMENTS = [];
for (let q = -2; q <= 2; q += 1) {
  for (let r = -2; r <= 2; r += 1) {
    const s = -q - r;
    const distance = Math.max(Math.abs(q), Math.abs(r), Math.abs(s));
    if (distance >= 1 && distance <= 2) WEBB_SEGMENTS.push([q, r]);
  }
}

function Webb({ uid }) {
  const size = 13;
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2b8" /><stop offset=".5" stopColor="#f2c14e" /><stop offset="1" stopColor="#a8741b" />
        </linearGradient>
        <linearGradient id={`${uid}-shield`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9a7e8" /><stop offset=".5" stopColor="#f0d9ff" /><stop offset="1" stopColor="#9b7cc7" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((layer) => (
        <polygon key={layer} points={`${40 + layer * 3},${150 + layer * 5} 160,${126 + layer * 5} ${280 - layer * 3},${150 + layer * 5} 160,${176 + layer * 4}`}
          fill={`url(#${uid}-shield)`} opacity={0.95 - layer * 0.14} stroke="#ffffff" strokeOpacity=".35" strokeWidth=".6" />
      ))}
      <line x1="160" y1="128" x2="160" y2="110" stroke="#9aa6bf" strokeWidth="3" />
      <g transform="translate(160 72)">
        {WEBB_SEGMENTS.map(([q, r]) => {
          const x = size * Math.sqrt(3) * (q + r / 2);
          const y = size * 1.5 * r;
          return <polygon key={`${q}${r}`} points={hexPoints(x, y, size - 1)} fill={`url(#${uid}-gold)`} stroke="#6b4a10" strokeWidth=".8" />;
        })}
        <line x1="-40" y1="34" x2="0" y2="-62" stroke="#c9d1df" strokeWidth="1.4" />
        <line x1="40" y1="34" x2="0" y2="-62" stroke="#c9d1df" strokeWidth="1.4" />
        <line x1="0" y1="-24" x2="0" y2="-62" stroke="#c9d1df" strokeWidth="1.4" />
        <circle cx="0" cy="-62" r="4" fill="#f2c14e" stroke="#6b4a10" strokeWidth=".8" />
      </g>
    </g>
  );
}

function Roman({ uid }) {
  return (
    <g transform="rotate(8 160 100)">
      <defs>
        <linearGradient id={`${uid}-tube`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6c7891" /><stop offset=".5" stopColor="#e9eef7" /><stop offset="1" stopColor="#7d889f" />
        </linearGradient>
        <linearGradient id={`${uid}-solar`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5a45a8" /><stop offset="1" stopColor="#221a4d" />
        </linearGradient>
      </defs>
      <path d="M128 40 L196 26 L196 128 L128 128 Z" fill={`url(#${uid}-tube)`} />
      <ellipse cx="162" cy="33" rx="34" ry="8" transform="rotate(-11 162 33)" fill="#1a2238" stroke="#d7deeb" strokeWidth="1.5" />
      {[60, 84, 108].map((y) => <line key={y} x1="128" y1={y} x2="196" y2={y} stroke="#7d889f" strokeWidth=".8" />)}
      <rect x="120" y="128" width="84" height="24" rx="3" fill="#b9c3d6" stroke="#6c7891" />
      <path d="M70 156 L250 156 L232 176 L88 176 Z" fill={`url(#${uid}-solar)`} stroke="#b89cff" strokeWidth=".8" />
      {[1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={70 + i * 22.5} y1="156" x2={88 + i * 18} y2="176" stroke="#b89cff" strokeOpacity=".4" strokeWidth=".6" />)}
      <rect x="198" y="132" width="16" height="10" fill="#f2c14e" opacity=".85" />
    </g>
  );
}

const ARTWORK = { hubble: Hubble, webb: Webb, roman: Roman };

/** Ilustración SVG propia de cada telescopio (respaldo si la foto no carga). */
export default function TelescopeIllustration({ telescopeId, accent = "#78aaff", title }) {
  const uid = useId().replace(/:/g, "");
  const Artwork = ARTWORK[telescopeId];

  return (
    <svg className="telescope-illustration" viewBox="0 0 320 200" role="img" aria-label={title ?? "Ilustración de un telescopio espacial"}>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor={accent} stopOpacity=".28" /><stop offset="1" stopColor="#050816" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill="#050816" />
      <rect width="320" height="200" fill={`url(#${uid}-glow)`} />
      {STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" className="telescope-illustration__star" />)}
      {Artwork ? <Artwork uid={uid} /> : <circle cx="160" cy="100" r="30" fill={accent} opacity=".6" />}
    </svg>
  );
}
