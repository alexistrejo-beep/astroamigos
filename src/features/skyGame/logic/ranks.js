const RANKS = [
  { min: 0, name: "Aprendiz de telescopio" },
  { min: 3, name: "Ojo de lince" },
  { min: 6, name: "Guía de constelaciones" },
  { min: 10, name: "Cazador/a del cielo profundo" },
  { min: 13, name: "Leyenda del observatorio" },
];

export function getRank(discoveredCount) {
  let current = RANKS[0];
  for (const r of RANKS) if (discoveredCount >= r.min) current = r;
  const next = RANKS.find((r) => r.min > discoveredCount) ?? null;
  return { name: current.name, next };
}
