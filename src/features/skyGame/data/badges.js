// Insignias de aprendizaje (solo presentación; las reglas viven en logic/badges.js).
export const BADGES = [
  { id: "primeraLuz", name: "Primera luz", symbol: "✦", color: "#78aaff", description: "Identifica tu primer objeto del cielo." },
  { id: "lunar", name: "Exploración lunar", symbol: "☾", color: "#f4f1e6", description: "Encuentra la Luna." },
  { id: "planetario", name: "Guardián/a planetario/a", symbol: "◍", color: "#ff9a6b", description: "Registra Marte, Júpiter y Saturno." },
  { id: "navegante", name: "Navegante estelar", symbol: "✧", color: "#cfe3ff", description: "Registra la Estrella Polar, Sirio y Vega." },
  { id: "orion", name: "Ronda de Orión", symbol: "⋆", color: "#ffb27a", description: "Completa la ronda de observación de Orión." },
  { id: "galaxias", name: "Cazador/a de galaxias", symbol: "◎", color: "#d8d2ff", description: "Registra Andrómeda y la Gran Nube de Magallanes." },
  { id: "sinAyuda", name: "Ojo sin ayuda", symbol: "◉", color: "#6ef0b0", description: "Completa 3 misiones sin pedir pista." },
  { id: "profundo", name: "Valentía de cielo profundo", symbol: "✺", color: "#ff9ad5", description: "Completa una misión en dificultad Cazador/a del Cielo Profundo." },
  { id: "bitacora", name: "Bitácora completa", symbol: "★", color: "#ffcf5a", description: "Registra los 13 objetos del cielo." },
  { id: "ruta", name: "Ruta completa", symbol: "⚑", color: "#7affc8", description: "Termina todas las misiones de la ruta." },
];

export const getBadge = (id) => BADGES.find((b) => b.id === id) ?? null;
