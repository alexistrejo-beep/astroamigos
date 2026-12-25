import { useId } from "react";
import { phasePath } from "../../utils/moonGeometry";
import "./MoonGlyph.css";

export { phasePath };

/** Luna pequeña estática (cuadrícula y listas). hemisphere: "north" | "south" invierte el lado iluminado. */
export default function MoonGlyph({ illumination, waxing, hemisphere = "north", size = 40, title }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const litRight = waxing !== (hemisphere === "south");
  const d = phasePath(illumination, litRight, 50, 50, 46);

  return (
    <svg className="moon-glyph" width={size} height={size} viewBox="0 0 100 100" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <radialGradient id={`lit-${id}`} cx="0.42" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#fffdf2" />
          <stop offset="1" stopColor="#cfc7b0" />
        </radialGradient>
        <clipPath id={`clip-${id}`}><path d={d} /></clipPath>
      </defs>
      <circle cx="50" cy="50" r="46" fill="#151a2c" stroke="rgba(200,210,240,.12)" />
      <path d={d} fill={`url(#lit-${id})`} />
      <g clipPath={`url(#clip-${id})`} fill="#9e9682" opacity="0.45">
        <ellipse cx="38" cy="36" rx="11" ry="9" />
        <ellipse cx="58" cy="46" rx="8" ry="10" />
        <ellipse cx="44" cy="62" rx="9" ry="6" />
        <circle cx="62" cy="72" r="3" />
        <circle cx="70" cy="30" r="2.5" />
      </g>
    </svg>
  );
}
