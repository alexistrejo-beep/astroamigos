// Personajes ficticios (no representan a personas reales).
// "look" alimenta al avatar SVG paramétrico de AstronomerAvatar.
export const ASTRONOMERS = [
  {
    id: "observatorio",
    title: "Astrónoma de observatorio",
    specialty: "Planetas y Luna",
    suggestedName: "Vega",
    look: { skin: "#c98d68", hair: "long", hairColor: "#2b1a14", headwear: "none", glasses: true, outfit: "#dfe6f7", accent: "#78aaff", bg: "#13234d" },
  },
  {
    id: "navegante",
    title: "Astrónomo navegante",
    specialty: "Orientación y estrellas guía",
    suggestedName: "Orión",
    look: { skin: "#7a4a2e", hair: "curly", hairColor: "#1a1110", headwear: "beanie", beard: true, outfit: "#2f6f73", accent: "#ffcf5a", bg: "#0f2a33" },
  },
  {
    id: "radio",
    title: "Astrofísica de radio",
    specialty: "Galaxias lejanas",
    suggestedName: "Nova",
    look: { skin: "#5a3423", hair: "puff", hairColor: "#120c0a", headwear: "headphones", outfit: "#6b4fe0", accent: "#ff7ad9", bg: "#251a4d" },
  },
  {
    id: "campo",
    title: "Astrónomo de campo",
    specialty: "Cielo profundo con linterna roja",
    suggestedName: "Cosmo",
    look: { skin: "#f0c7a4", hair: "short", hairColor: "#b5651d", headwear: "headlamp", freckles: true, outfit: "#b8402e", accent: "#ff4d4d", bg: "#2a1616" },
  },
  {
    id: "cometas",
    title: "Cazadora de cometas",
    specialty: "Cúmulos y nebulosas",
    suggestedName: "Lyra",
    look: { skin: "#e2a982", hair: "braid", hairColor: "#d9a441", headwear: "beret", outfit: "#1f4e8c", accent: "#9fe6ff", bg: "#0c2240" },
  },
  {
    id: "cartografo",
    title: "Cartógrafo estelar",
    specialty: "Mapas y constelaciones",
    suggestedName: "Atlas",
    look: { skin: "#d8a27c", hair: "gray", hairColor: "#cfd6e3", headwear: "none", glasses: true, beard: true, outfit: "#3b3f55", accent: "#ffd27a", bg: "#1c1f33" },
  },
  {
    id: "auroras",
    title: "Astrónoma de auroras",
    specialty: "Fenómenos del cielo",
    suggestedName: "Aurora",
    look: { skin: "#b97a55", hair: "none", headwear: "hijab", hijabColor: "#1f8a7a", outfit: "#16473f", accent: "#7affc8", bg: "#0b2a28" },
  },
  {
    id: "telescopio",
    title: "Astrónomo de telescopio",
    specialty: "Lunas de Júpiter",
    suggestedName: "Tito",
    look: { skin: "#8d5a3b", hair: "short", hairColor: "#15100e", headwear: "none", glasses: true, outfit: "#c88a2c", accent: "#ffe08a", bg: "#2b2110" },
  },
];

export const getAstronomer = (id) => ASTRONOMERS.find((a) => a.id === id) ?? ASTRONOMERS[0];
