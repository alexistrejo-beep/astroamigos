// Ruta de misiones progresiva. Las "rondas" piden varios objetos en una misma misión.
export const CHAPTERS = {
  primeros: "Primeros pasos",
  estrellas: "Estrellas guía",
  profundo: "Cielo profundo",
  rondas: "Grandes rondas",
};

export const MISSIONS = [
  { id: "luna", chapter: "primeros", title: "Busca la Luna", targets: ["moon"] },
  { id: "marte", chapter: "primeros", title: "Encuentra el planeta Marte", targets: ["mars"] },
  { id: "jupiter", chapter: "primeros", title: "Encuentra Júpiter, el planeta más grande", targets: ["jupiter"] },
  { id: "sirio", chapter: "estrellas", title: "Localiza Sirio, la estrella más brillante del cielo nocturno", targets: ["sirius"] },
  { id: "polar", chapter: "estrellas", title: "Localiza la Estrella Polar y encuentra el Norte", targets: ["polaris"] },
  { id: "vega", chapter: "estrellas", title: "Busca Vega, la joya de la constelación de Lira", targets: ["vega"] },
  { id: "ronda-orion", chapter: "estrellas", title: "Ronda de observación: Orión", description: "Identifica Betelgeuse, Rigel y la Nebulosa de Orión.", targets: ["betelgeuse", "rigel", "orionNebula"] },
  { id: "pleyades", chapter: "profundo", title: "Encuentra el cúmulo de las Pléyades", targets: ["pleiades"] },
  { id: "andromeda", chapter: "profundo", title: "Descubre la galaxia de Andrómeda", targets: ["andromeda"] },
  { id: "magallanes", chapter: "profundo", title: "Descubre una galaxia vecina: la Gran Nube de Magallanes", targets: ["lmc"] },
  { id: "saturno", chapter: "profundo", title: "Localiza Saturno, el planeta de los anillos", targets: ["saturn"] },
  { id: "ronda-planetas", chapter: "rondas", title: "Gran ronda planetaria", description: "Identifica Marte, Júpiter y Saturno en una misma noche.", targets: ["mars", "jupiter", "saturn"] },
  { id: "ronda-galaxias", chapter: "rondas", title: "Ronda final: galaxias y nebulosas", description: "Identifica Andrómeda, la Gran Nube de Magallanes y la Nebulosa de Orión.", targets: ["andromeda", "lmc", "orionNebula"] },
];
