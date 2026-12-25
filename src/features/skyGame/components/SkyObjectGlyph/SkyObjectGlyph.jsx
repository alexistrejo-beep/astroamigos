import { useId } from "react";
import "./SkyObjectGlyph.css";

/** Representación visual (SVG) de cada tipo de objeto celeste. */
export default function SkyObjectGlyph({ glyph, color, size }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const glow = (
    <radialGradient id={`g-${id}`}>
      <stop offset="0" stopColor="#fff" />
      <stop offset="0.25" stopColor={color} />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </radialGradient>
  );

  const content = (() => {
    switch (glyph) {
      case "moon":
        return (
          <>
            <defs>
              <radialGradient id={`m-${id}`} cx="0.4" cy="0.4"><stop offset="0" stopColor="#fffdf3" /><stop offset="1" stopColor="#cfc8b4" /></radialGradient>
              <mask id={`k-${id}`}><rect width="100" height="100" fill="#fff" /><circle cx="30" cy="44" r="32" fill="#000" /></mask>
            </defs>
            <circle cx="50" cy="50" r="48" fill="#f4f1e6" opacity="0.12" />
            <circle cx="50" cy="50" r="34" fill="#1d2133" />
            <circle cx="50" cy="50" r="34" fill={`url(#m-${id})`} mask={`url(#k-${id})`} />
            <g fill="#a9a28f" opacity="0.55" mask={`url(#k-${id})`}>
              <circle cx="62" cy="40" r="5" /><circle cx="70" cy="58" r="3.5" /><circle cx="56" cy="66" r="4" /><circle cx="76" cy="44" r="2.5" />
            </g>
          </>
        );
      case "planet":
        return (
          <>
            <defs>{glow}</defs>
            <circle cx="50" cy="50" r="48" fill={`url(#g-${id})`} opacity="0.55" />
            <circle cx="50" cy="50" r="15" fill={color} />
            <circle cx="45" cy="45" r="6" fill="#fff" opacity="0.35" />
          </>
        );
      case "jupiter":
        return (
          <>
            <defs>{glow}</defs>
            <circle cx="50" cy="50" r="48" fill={`url(#g-${id})`} opacity="0.5" />
            <circle cx="50" cy="50" r="17" fill={color} />
            <path d="M34 45 H66 M33 53 H67" stroke="#c99b62" strokeWidth="3" />
            <ellipse cx="57" cy="57" rx="3.5" ry="2" fill="#c0603e" />
          </>
        );
      case "saturn":
        return (
          <>
            <defs>{glow}</defs>
            <circle cx="50" cy="50" r="48" fill={`url(#g-${id})`} opacity="0.45" />
            <ellipse cx="50" cy="50" rx="34" ry="9" fill="none" stroke="#d9c38a" strokeWidth="3" transform="rotate(-18 50 50)" />
            <circle cx="50" cy="50" r="14" fill={color} />
            <path d="M22 59 Q50 50 78 41" stroke="#d9c38a" strokeWidth="3" fill="none" transform="rotate(0)" opacity="0.9" />
          </>
        );
      case "star":
        return (
          <>
            <defs>{glow}</defs>
            <circle cx="50" cy="50" r="48" fill={`url(#g-${id})`} />
            <path d="M50 8 L52 48 L92 50 L52 52 L50 92 L48 52 L8 50 L48 48Z" fill={color} opacity="0.75" />
            <circle cx="50" cy="50" r="5" fill="#fff" />
          </>
        );
      case "galaxy":
        return (
          <>
            <defs>
              <radialGradient id={`gx-${id}`}><stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.2" stopColor={color} stopOpacity="0.7" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>
            </defs>
            <ellipse cx="50" cy="50" rx="48" ry="15" fill={`url(#gx-${id})`} transform="rotate(-35 50 50)" />
            <ellipse cx="50" cy="50" rx="30" ry="7" fill="none" stroke={color} strokeOpacity="0.35" transform="rotate(-35 50 50)" />
          </>
        );
      case "nebula":
        return (
          <>
            <defs>
              <radialGradient id={`n-${id}`}><stop offset="0" stopColor="#fff" stopOpacity="0.9" /><stop offset="0.3" stopColor={color} stopOpacity="0.6" /><stop offset="1" stopColor="#6a7dff" stopOpacity="0" /></radialGradient>
            </defs>
            <circle cx="46" cy="52" r="40" fill={`url(#n-${id})`} />
            <circle cx="60" cy="42" r="26" fill={`url(#n-${id})`} opacity="0.7" />
            {[[48, 50], [52, 48], [50, 53], [47, 47]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" fill="#fff" />)}
          </>
        );
      case "cluster":
        return (
          <>
            <circle cx="50" cy="50" r="46" fill={color} opacity="0.08" />
            {[[40, 40, 4], [58, 36, 3.4], [66, 50, 3.8], [50, 56, 3], [36, 58, 2.6], [56, 68, 2.8], [72, 64, 2.2]].map(([x, y, r]) => (
              <g key={`${x}${y}`}>
                <circle cx={x} cy={y} r={r * 3} fill={color} opacity="0.18" />
                <circle cx={x} cy={y} r={r} fill="#eef5ff" />
              </g>
            ))}
          </>
        );
      case "cloud":
        return (
          <>
            <defs>
              <radialGradient id={`c-${id}`}><stop offset="0" stopColor={color} stopOpacity="0.55" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>
            </defs>
            <ellipse cx="46" cy="52" rx="46" ry="30" fill={`url(#c-${id})`} />
            <ellipse cx="58" cy="44" rx="28" ry="18" fill={`url(#c-${id})`} />
          </>
        );
      default:
        return <circle cx="50" cy="50" r="10" fill={color} />;
    }
  })();

  return (
    <svg className={`glyph glyph--${glyph}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {content}
    </svg>
  );
}
