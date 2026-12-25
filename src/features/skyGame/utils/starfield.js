// Campo de estrellas de fondo generado con semilla fija: siempre el mismo cielo.
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TINTS = ["#ffffff", "#ffffff", "#dce8ff", "#c8d8ff", "#fff2d8", "#ffd9b0"];

export function createStarfield(count = 950, seed = 20261218) {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => {
    const bright = Math.pow(rand(), 3.2);
    return {
      az: rand() * 360,
      alt: (Math.asin(rand()) * 180) / Math.PI, // distribución uniforme sobre la bóveda
      r: 0.35 + bright * 1.5,
      a: 0.35 + bright * 0.65,
      color: TINTS[Math.floor(rand() * TINTS.length)],
    };
  });
}

// Banda de la Vía Láctea: manchas suaves sobre un arco que cruza el cielo.
export function createMilkyWay(seed = 7) {
  const rand = mulberry32(seed);
  const blobs = [];
  for (let t = 0; t < 360; t += 5) {
    blobs.push({
      az: t + rand() * 4,
      alt: 38 + 32 * Math.sin(((t + 40) * Math.PI) / 180) + (rand() - 0.5) * 8,
      size: 7 + rand() * 9,
      a: 0.035 + rand() * 0.05,
    });
  }
  return blobs;
}
