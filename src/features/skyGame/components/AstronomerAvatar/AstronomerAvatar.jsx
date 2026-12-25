import { useId } from "react";
import "./AstronomerAvatar.css";

const BG_STARS = [[18, 22, 1.2], [96, 18, 1], [104, 46, 1.4], [14, 60, 0.9], [28, 38, 0.7], [90, 32, 0.6]];

function HairBack({ hair, color }) {
  if (hair === "long") return <path d="M34 50 Q28 92 38 106 L82 106 Q92 92 86 50 Q86 26 60 26 Q34 26 34 50Z" fill={color} />;
  if (hair === "braid")
    return (
      <g fill={color}>
        <path d="M36 52 Q36 28 60 28 Q84 28 84 52 Z" />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={86 + i * 1.5} cy={66 + i * 10} rx="6" ry="6.5" />)}
      </g>
    );
  if (hair === "puff") return <circle cx="60" cy="30" r="24" fill={color} />;
  return null;
}

function HairFront({ hair, color }) {
  switch (hair) {
    case "long":
    case "braid":
      return <path d="M37 54 Q36 28 60 29 Q84 28 83 54 Q78 40 64 37 Q52 44 37 54Z" fill={color} />;
    case "short":
      return <path d="M37 52 Q36 27 60 27 Q84 27 83 52 Q80 38 68 36 Q60 41 50 38 Q41 41 37 52Z" fill={color} />;
    case "curly":
      return (
        <g fill={color}>
          {[[42, 40], [50, 33], [60, 31], [70, 33], [78, 40], [38, 49], [82, 49]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" />)}
        </g>
      );
    case "puff":
      return <path d="M38 50 Q40 33 60 33 Q80 33 82 50 Q72 41 60 41 Q48 41 38 50Z" fill={color} />;
    case "gray":
      return (
        <g fill={color}>
          <path d="M36 58 Q34 42 42 38 Q42 50 40 60Z" />
          <path d="M84 58 Q86 42 78 38 Q78 50 80 60Z" />
          <path d="M46 34 Q60 28 74 34 Q60 32 46 34Z" />
        </g>
      );
    default:
      return null;
  }
}

function Headwear({ type, accent, hijabColor }) {
  switch (type) {
    case "beanie":
      return (
        <g>
          <path d="M36 46 Q36 20 60 20 Q84 20 84 46Z" fill={accent} />
          <rect x="34" y="40" width="52" height="9" rx="4" fill="#e9b93f" />
          <circle cx="60" cy="18" r="5" fill="#fff3c4" />
        </g>
      );
    case "headphones":
      return (
        <g>
          <path d="M34 58 Q32 22 60 22 Q88 22 86 58" fill="none" stroke="#1c1630" strokeWidth="5" />
          <rect x="29" y="50" width="10" height="17" rx="4" fill={accent} />
          <rect x="81" y="50" width="10" height="17" rx="4" fill={accent} />
        </g>
      );
    case "headlamp":
      return (
        <g>
          <path d="M37 45 Q60 37 83 45" fill="none" stroke="#2a2a33" strokeWidth="5" />
          <circle cx="60" cy="40" r="6" fill="#2a2a33" />
          <circle cx="60" cy="40" r="3.6" fill={accent} className="avatar__lamp" />
        </g>
      );
    case "beret":
      return (
        <g>
          <ellipse cx="56" cy="30" rx="27" ry="10" fill={accent} transform="rotate(-10 56 30)" />
          <circle cx="54" cy="21" r="2.5" fill={accent} />
        </g>
      );
    case "hijab":
      return <path d="M60 22 C30 22 30 60 30 82 Q38 106 60 108 Q82 106 90 82 C90 60 90 22 60 22Z" fill={hijabColor} />;
    default:
      return null;
  }
}

/** Avatar SVG paramétrico para cada astrónomo/astrónoma. */
export default function AstronomerAvatar({ astronomer, size = 96, title }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const l = astronomer.look;
  const hijab = l.headwear === "hijab";

  return (
    <svg className="avatar" width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={title ?? astronomer.title}>
      <defs>
        <clipPath id={`clip-${uid}`}><circle cx="60" cy="60" r="58" /></clipPath>
        <radialGradient id={`bg-${uid}`} cx="0.3" cy="0.2" r="1">
          <stop offset="0" stopColor={l.bg} stopOpacity="0.7" />
          <stop offset="1" stopColor="#03040b" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#clip-${uid})`}>
        <rect width="120" height="120" fill={`url(#bg-${uid})`} />
        {BG_STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity="0.7" />)}

        {hijab ? <Headwear type="hijab" hijabColor={l.hijabColor} /> : <HairBack hair={l.hair} color={l.hairColor} />}

        {/* Cuerpo y cuello */}
        <path d="M16 122 Q20 92 60 88 Q100 92 104 122Z" fill={l.outfit} />
        <path d="M48 90 L60 104 L72 90" fill="none" stroke={l.accent} strokeWidth="3" strokeLinejoin="round" />
        <rect x="52" y="72" width="16" height="18" rx="6" fill={l.skin} />
        <rect x="52" y="74" width="16" height="6" fill="#000" opacity="0.12" />

        {/* Cabeza */}
        {!hijab && <circle cx="38" cy="58" r="5" fill={l.skin} />}
        {!hijab && <circle cx="82" cy="58" r="5" fill={l.skin} />}
        <ellipse cx="60" cy="56" rx={hijab ? 19 : 22} ry={hijab ? 22 : 25} fill={l.skin} />

        {l.beard && <path d="M39 60 Q41 86 60 88 Q79 86 81 60 Q75 76 60 76 Q45 76 39 60Z" fill={l.hairColor} />}

        {/* Rostro */}
        <circle cx="51" cy="57" r="2.7" fill="#17141f" />
        <circle cx="69" cy="57" r="2.7" fill="#17141f" />
        <circle cx="52" cy="56" r="0.9" fill="#fff" />
        <circle cx="70" cy="56" r="0.9" fill="#fff" />
        <circle cx="46" cy="65" r="3.6" fill="#ff8a8a" opacity="0.3" />
        <circle cx="74" cy="65" r="3.6" fill="#ff8a8a" opacity="0.3" />
        {l.freckles && [[47, 62], [50, 64], [44, 64], [70, 64], [73, 62], [76, 64]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="0.8" fill="#8a4b2a" />)}
        <path d="M53 67 Q60 73 67 67" fill="none" stroke={l.beard ? "#f6e8dc" : "#5a2d2d"} strokeWidth="2.2" strokeLinecap="round" />

        {l.glasses && (
          <g fill="none" stroke="#e8eeff" strokeWidth="1.8">
            <circle cx="51" cy="57" r="6.5" />
            <circle cx="69" cy="57" r="6.5" />
            <path d="M57.5 57 L62.5 57" />
          </g>
        )}

        {!hijab && <HairFront hair={l.hair} color={l.hairColor} />}
        {!hijab && <Headwear type={l.headwear} accent={l.accent} />}

        {/* Insignia de estrella */}
        <path d="M86 98 l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z" fill={l.accent} />
      </g>
      <circle cx="60" cy="60" r="58" fill="none" stroke={l.accent} strokeOpacity="0.55" strokeWidth="2" />
    </svg>
  );
}
