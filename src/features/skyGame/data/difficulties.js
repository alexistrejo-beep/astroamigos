// Niveles de dificultad: ajustan la ayuda de la brújula y las pistas, el tamaño y brillo
// de los objetos, el tamaño de la mira y la recompensa.
export const DIFFICULTIES = [
  {
    id: "novato",
    name: "Explorador/a Novato/a",
    symbol: "☾",
    description: "Objetos más grandes y mira amplia. La brújula siempre señala el objetivo y las pistas no restan puntos.",
    reticle: 62,
    sizeScale: 1.35,
    dimDeepSky: false,
    compassTarget: "always", // always | hint | never
    hintClue: true,
    hintPenalty: false,
    multiplier: 1,
  },
  {
    id: "campo",
    name: "Astrónomo/a de Campo",
    symbol: "✦",
    description: "Tamaños normales. La brújula marca el objetivo solo si pides pista, y la pista resta puntos.",
    reticle: 44,
    sizeScale: 1,
    dimDeepSky: false,
    compassTarget: "hint",
    hintClue: true,
    hintPenalty: true,
    multiplier: 1.5,
  },
  {
    id: "profundo",
    name: "Cazador/a del Cielo Profundo",
    symbol: "✺",
    description: "Mira estrecha, objetos pequeños y galaxias o nebulosas tenues. La pista solo da la dirección y la brújula nunca marca el objetivo.",
    reticle: 30,
    sizeScale: 0.75,
    dimDeepSky: true,
    compassTarget: "never",
    hintClue: false,
    hintPenalty: true,
    multiplier: 2,
  },
];

export const DEFAULT_DIFFICULTY = "novato";
export const getDifficulty = (id) => DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[0];
