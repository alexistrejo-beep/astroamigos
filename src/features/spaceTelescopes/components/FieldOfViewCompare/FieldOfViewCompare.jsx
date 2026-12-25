import { useMemo, useState } from "react";
import "./FieldOfViewCompare.css";

const PX_PER_DEG = 560; // escala del dibujo: 560 px = 1 grado de cielo
const CENTER = { x: 320, y: 160 };
const ZOOM = 2.5; // aumento de la lupa inferior
const COLORS = { roman: "#b89cff", hubble: "#78aaff", webb: "#f2c14e", moon: "#e8e3d3" };
const ROMAN_ARC = [26, 9, 0, 0, 9, 26]; // curvatura de las columnas de detectores (px)

/* Estrellas deterministas (generador congruencial) para que el dibujo sea estable. */
function makeStars(count, seed = 7) {
  let value = seed;
  const next = () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
  return Array.from({ length: count }, () => ({ x: next() * 640, y: next() * 320, r: next() * 1.1 + 0.25, o: next() * 0.6 + 0.2 }));
}

function romanDetectors(detectorDeg) {
  const size = detectorDeg * PX_PER_DEG;
  const gap = 0.008 * PX_PER_DEG;
  const width = 6 * size + 5 * gap;
  const height = 3 * size + 2 * gap;
  const x0 = CENTER.x - width / 2;
  const y0 = CENTER.y - height / 2 - 12;
  const rects = [];
  for (let col = 0; col < 6; col += 1) {
    for (let row = 0; row < 3; row += 1) {
      rects.push({ key: `${col}-${row}`, x: x0 + col * (size + gap), y: y0 + row * (size + gap) + ROMAN_ARC[col], size });
    }
  }
  return rects;
}

/** Rectángulos de los campos pequeños, centrados en (x, y), con un factor de escala. */
function smallFootprintShapes(footprint, x, y, scale = 1) {
  const px = PX_PER_DEG * scale;
  if (footprint.moduleDeg) {
    const size = footprint.moduleDeg * px;
    const gap = footprint.gapDeg * px;
    const total = size * 2 + gap;
    return [
      { x: x - total / 2, y: y - size / 2, w: size, h: size },
      { x: x - total / 2 + size + gap, y: y - size / 2, w: size, h: size },
    ];
  }
  const w = footprint.widthDeg * px;
  const h = footprint.heightDeg * px;
  return [{ x: x - w / 2, y: y - h / 2, w, h }];
}

const roundRatio = (value) => (value >= 50 ? Math.round(value / 10) * 10 : Math.round(value));

/** Comparación a escala real del campo de visión de Roman, Hubble y Webb. */
export default function FieldOfViewCompare({ footprints = [], moonDiameterDeg = 0.5, isKids = false }) {
  const [layers, setLayers] = useState({ roman: true, hubble: true, webb: true, moon: true });
  const stars = useMemo(() => makeStars(170), []);

  const roman = footprints.find((footprint) => footprint.telescopeId === "roman");
  const small = footprints.filter((footprint) => footprint.telescopeId !== "roman");
  const detectors = roman ? romanDetectors(roman.detectorDeg ?? 0.125) : [];
  const moonRadius = (moonDiameterDeg * PX_PER_DEG) / 2;

  const smallPositions = small.map((footprint, index) => ({
    footprint,
    x: CENTER.x - 46 + index * 46,
    insetX: 160 + index * 160,
  }));

  const toggle = (id) => setLayers((current) => ({ ...current, [id]: !current[id] }));
  const layerButtons = [
    { id: "roman", label: "Roman" },
    { id: "hubble", label: "Hubble" },
    { id: "webb", label: "Webb" },
    { id: "moon", label: isKids ? "La Luna llena" : "Luna llena (0,5°)" },
  ];

  return (
    <div className="fov-compare">
      <div className="fov-compare__layers" role="group" aria-label="Mostrar u ocultar campos">
        {layerButtons.map((button) => (
          <button key={button.id} type="button" aria-pressed={layers[button.id]} className={layers[button.id] ? "is-on" : ""} style={{ "--layer": COLORS[button.id] }} onClick={() => toggle(button.id)}>
            <span aria-hidden="true" /> {button.label}
          </button>
        ))}
      </div>

      <svg className="fov-compare__svg" viewBox="0 0 640 440" role="img" aria-label="Diagrama a escala: el campo de Roman es mucho mayor que los de Hubble y Webb, y algo mayor que la Luna llena.">
        <defs>
          <radialGradient id="fov-moon" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#f4f0e4" stopOpacity=".5" />
            <stop offset="1" stopColor="#9c968a" stopOpacity=".18" />
          </radialGradient>
        </defs>
        <rect width="640" height="440" fill="#050816" />
        {stars.map((star, index) => <circle key={index} cx={star.x} cy={star.y} r={star.r} fill="#fff" opacity={star.o} />)}

        {layers.moon && (
          <g className="fov-compare__moon">
            <circle cx={CENTER.x} cy={CENTER.y} r={moonRadius} fill="url(#fov-moon)" stroke={COLORS.moon} strokeDasharray="4 5" strokeOpacity=".6" />
            <text x={CENTER.x} y={CENTER.y + moonRadius + 14} textAnchor="middle" fill={COLORS.moon} fontSize="11">Luna llena</text>
          </g>
        )}

        {layers.roman && roman && (
          <g className="fov-compare__roman">
            {detectors.map((detector) => (
              <rect key={detector.key} x={detector.x} y={detector.y} width={detector.size} height={detector.size} fill={COLORS.roman} fillOpacity=".14" stroke={COLORS.roman} strokeWidth="1.2" />
            ))}
            <text x={detectors[0]?.x ?? 100} y={Math.min(...detectors.map((d) => d.y)) - 8} fill={COLORS.roman} fontSize="12" fontWeight="700">
              {isKids ? "Una foto de Roman" : "Roman · WFI (18 detectores)"}
            </text>
          </g>
        )}

        {smallPositions.map(({ footprint, x }) => layers[footprint.telescopeId] && (
          <g key={footprint.id}>
            {smallFootprintShapes(footprint, x, CENTER.y).map((shape, index) => (
              <rect key={index} x={shape.x} y={shape.y} width={shape.w} height={shape.h} fill={COLORS[footprint.telescopeId]} fillOpacity=".5" stroke={COLORS[footprint.telescopeId]} strokeWidth="1" />
            ))}
          </g>
        ))}

        {/* Lupa con los campos pequeños, para poder leerlos */}
        <g className="fov-compare__lens">
          <rect x="16" y="322" width="608" height="116" fill="#070b19" stroke="#405681" />
          <text x="612" y="338" textAnchor="end" fill="#8996b2" fontSize="11">{isKids ? "Lupa: los cuadritos de Hubble y Webb, más grandes" : `Lupa ×${String(ZOOM).replace(".", ",")} · campos de Hubble y Webb`}</text>
          {smallPositions.map(({ footprint, x, insetX }) => (
            <g key={footprint.id} opacity={layers[footprint.telescopeId] ? 1 : 0.2}>
              <line x1={x} y1={CENTER.y + 18} x2={insetX} y2="336" stroke={COLORS[footprint.telescopeId]} strokeOpacity=".35" strokeDasharray="2 4" />
              {smallFootprintShapes(footprint, insetX, 378, ZOOM).map((shape, index) => (
                <rect key={index} x={shape.x} y={shape.y} width={shape.w} height={shape.h} fill={COLORS[footprint.telescopeId]} fillOpacity=".35" stroke={COLORS[footprint.telescopeId]} strokeWidth="1.2" />
              ))}
              <text x={insetX} y="434" textAnchor="middle" fill={COLORS[footprint.telescopeId]} fontSize="11" fontWeight="700">{footprint.label}</text>
            </g>
          ))}
        </g>
      </svg>

      {roman && (
        <ul className="fov-compare__stats">
          {small.map((footprint) => (
            <li key={footprint.id} style={{ "--layer": COLORS[footprint.telescopeId] }}>
              <strong>≈ {roundRatio(roman.areaSqDeg / footprint.areaSqDeg)}×</strong>
              <span>{isKids ? `más cielo que ${footprint.label}` : `el área de ${footprint.label}`}</span>
            </li>
          ))}
          <li style={{ "--layer": COLORS.moon }}>
            <strong>≈ {(roman.areaSqDeg / (Math.PI * (moonDiameterDeg / 2) ** 2)).toFixed(1).replace(".", ",")}×</strong>
            <span>{isKids ? "lo que tapa la Luna llena" : "el área de la Luna llena"}</span>
          </li>
        </ul>
      )}
      <p className="fov-compare__note">Dibujo a escala real (560 px = 1°). La forma curva del campo de Roman es aproximada.</p>
    </div>
  );
}
