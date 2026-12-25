// Catálogo base de referencia tipo Messier / cielo profundo (J2000 aproximado).
// ra en horas, dec en grados, mag = magnitud aparente integrada (null si no aplica).
// Los objetos que registra la persona se guardan aparte (catálogo propio AA-XX).

export const CATALOG_CATEGORIES = [
  "Cúmulo abierto",
  "Cúmulo globular",
  "Nebulosa",
  "Galaxia",
  "Estrella / Sistema",
  "Otro",
];

export const CUSTOM_CODE_PREFIX = "AA";

const dso = (code, name, category, ra, dec, mag, constellation, note = "") => ({ code, name, category, ra, dec, mag, constellation, note });

export const BASE_CATALOG = [
  dso("M1", "Nebulosa del Cangrejo", "Nebulosa", 5.5755, 22.0145, 8.4, "Taurus", "Remanente de la supernova de 1054."),
  dso("M4", "Cúmulo de Escorpio", "Cúmulo globular", 16.3931, -26.5258, 5.6, "Scorpius", "Junto a Antares; fácil con binoculares."),
  dso("M5", "M5", "Cúmulo globular", 15.3092, 2.0811, 5.6, "Serpens"),
  dso("M6", "Cúmulo de la Mariposa", "Cúmulo abierto", 17.6683, -32.2533, 4.2, "Scorpius"),
  dso("M7", "Cúmulo de Ptolomeo", "Cúmulo abierto", 17.8975, -34.7928, 3.3, "Scorpius", "Visible a simple vista en cielo oscuro."),
  dso("M8", "Nebulosa de la Laguna", "Nebulosa", 18.0631, -24.3833, 6.0, "Sagittarius"),
  dso("M11", "Cúmulo del Pato Salvaje", "Cúmulo abierto", 18.8513, -6.2667, 6.3, "Scutum"),
  dso("M13", "Gran Cúmulo de Hércules", "Cúmulo globular", 16.6948, 36.4613, 5.8, "Hercules", "Bajo en el horizonte norte desde Posadas."),
  dso("M16", "Nebulosa del Águila", "Nebulosa", 18.3131, -13.8067, 6.0, "Serpens"),
  dso("M17", "Nebulosa Omega", "Nebulosa", 18.3463, -16.1717, 6.0, "Sagittarius"),
  dso("M20", "Nebulosa Trífida", "Nebulosa", 18.045, -22.9717, 6.3, "Sagittarius"),
  dso("M22", "M22", "Cúmulo globular", 18.6067, -23.9047, 5.1, "Sagittarius"),
  dso("M27", "Nebulosa Dumbbell", "Nebulosa", 19.9934, 22.7212, 7.5, "Vulpecula"),
  dso("M31", "Galaxia de Andrómeda", "Galaxia", 0.7123, 41.2692, 3.4, "Andromeda", "Baja hacia el norte en el hemisferio sur."),
  dso("M33", "Galaxia del Triángulo", "Galaxia", 1.5641, 30.6602, 5.7, "Triangulum"),
  dso("M41", "M41", "Cúmulo abierto", 6.7667, -20.7167, 4.5, "Canis Major", "Al sur de Sirio."),
  dso("M42", "Gran Nebulosa de Orión", "Nebulosa", 5.5881, -5.3911, 4.0, "Orion", "La espada de Orión; visible a simple vista."),
  dso("M44", "El Pesebre", "Cúmulo abierto", 8.6683, 19.6667, 3.7, "Cancer"),
  dso("M45", "Las Pléyades", "Cúmulo abierto", 3.7833, 24.1167, 1.6, "Taurus", "Las Siete Cabritas."),
  dso("M47", "M47", "Cúmulo abierto", 7.61, -14.4833, 4.2, "Puppis"),
  dso("M51", "Galaxia del Remolino", "Galaxia", 13.4983, 47.1953, 8.4, "Canes Venatici"),
  dso("M57", "Nebulosa del Anillo", "Nebulosa", 18.893, 33.0292, 8.8, "Lyra"),
  dso("M81", "Galaxia de Bode", "Galaxia", 9.9259, 69.0653, 6.9, "Ursa Major"),
  dso("M83", "Molinillo Austral", "Galaxia", 13.6167, -29.8656, 7.5, "Hydra"),
  dso("M104", "Galaxia del Sombrero", "Galaxia", 12.6664, -11.6231, 8.0, "Virgo"),
  dso("NGC 5139", "Omega Centauri", "Cúmulo globular", 13.4467, -47.4794, 3.7, "Centaurus", "El globular más brillante del cielo."),
  dso("NGC 104", "47 Tucanae", "Cúmulo globular", 0.4014, -72.0814, 4.1, "Tucana", "Junto a la Pequeña Nube de Magallanes."),
  dso("NGC 3372", "Nebulosa de Carina", "Nebulosa", 10.752, -59.8667, 1.0, "Carina"),
  dso("NGC 4755", "El Joyero", "Cúmulo abierto", 12.8933, -60.3333, 4.2, "Crux", "Junto a Mimosa en la Cruz del Sur."),
  dso("NGC 2070", "Nebulosa de la Tarántula", "Nebulosa", 5.6439, -69.1006, 8.0, "Dorado"),
  dso("NGC 3532", "Pozo de los Deseos", "Cúmulo abierto", 11.0933, -58.75, 3.0, "Carina"),
  dso("IC 2602", "Pléyades del Sur", "Cúmulo abierto", 10.7167, -64.4, 1.9, "Carina"),
  dso("LMC", "Gran Nube de Magallanes", "Galaxia", 5.3923, -69.7561, 0.9, "Dorado", "Galaxia satélite; circumpolar desde Posadas."),
  dso("SMC", "Pequeña Nube de Magallanes", "Galaxia", 0.8775, -72.8286, 2.7, "Tucana"),
  dso("C99", "Saco de Carbón", "Nebulosa", 12.85, -62.5, null, "Crux", "Nebulosa oscura junto a la Cruz del Sur."),
  { ...dso("SYS-ACEN", "Sistema Alfa Centauri", "Estrella / Sistema", 14.66, -60.835, -0.27, "Centaurus", "Sistema estelar más cercano al Sol."), starId: "rigil-kent" },
  { ...dso("SYS-ALB", "Albireo (doble)", "Estrella / Sistema", 19.512, 27.96, 3.05, "Cygnus", "Doble de colores dorado y azul."), starId: "albireo" },
  { ...dso("SYS-MIZ", "Mizar y Alcor", "Estrella / Sistema", 13.3988, 54.925, 2.23, "Ursa Major"), starId: "mizar" },
  { ...dso("SYS-ACR", "Ácrux (múltiple)", "Estrella / Sistema", 12.4433, -63.099, 0.76, "Crux"), starId: "acrux" },
];

/** Clave única para cualquier objeto del mini Stellarium. */
export const catalogKey = (item) => (item?.starId ? `star:${item.starId}` : `dso:${item?.code}`);
