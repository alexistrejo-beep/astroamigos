/**
 * Fotos precargadas por telescopio (NASA, dominio público, vía Wikimedia Commons).
 * La primera de cada telescopio es la foto principal por defecto.
 * Para sumar un telescopio nuevo basta con añadir sus fotos aquí con su `telescopeId`.
 */

const commonsImage = (fileName, width = 1200) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;

export const presetTelescopePhotos = [
  {
    id: "preset-hubble-sts125",
    telescopeId: "hubble",
    src: commonsImage("Hubble_2009_close-up_2.jpg"),
    title: "Hubble sobre la Tierra",
    caption: "Fotografiado por los astronautas de la misión STS-125, la última visita de servicio (2009).",
    credit: "NASA · Dominio público",
    isIllustration: false,
    featured: true,
    createdAt: "2009-05-19",
  },
  {
    id: "preset-hubble-sm4",
    telescopeId: "hubble",
    src: commonsImage("HST-SM4.jpeg"),
    title: "Hubble tras su última reparación",
    caption: "Liberado del brazo robótico del transbordador Atlantis al terminar la Misión de Servicio 4.",
    credit: "NASA · Dominio público",
    isIllustration: false,
    featured: false,
    createdAt: "2009-05-19",
  },
  {
    id: "preset-webb-model3",
    telescopeId: "webb",
    src: commonsImage("JWST_spacecraft_model_3.png"),
    title: "Webb desplegado",
    caption: "Representación del telescopio con su espejo dorado y su parasol de cinco capas.",
    credit: "NASA · Dominio público",
    isIllustration: true,
    featured: true,
    createdAt: "2021-12-25",
  },
  {
    id: "preset-webb-model2",
    telescopeId: "webb",
    src: commonsImage("JWST_spacecraft_model_2.png"),
    title: "Webb visto desde otro ángulo",
    caption: "El lado del parasol que mira al Sol protege los instrumentos del calor.",
    credit: "NASA · Dominio público",
    isIllustration: true,
    featured: false,
    createdAt: "2021-12-25",
  },
  {
    id: "preset-webb-mirror",
    telescopeId: "webb",
    src: commonsImage("James_Webb_Space_Telescope_Mirror37.jpg"),
    title: "Segmentos del espejo en pruebas",
    caption: "Un ingeniero de Ball Aerospace se refleja en los segmentos del espejo durante las pruebas en tierra.",
    credit: "NASA · Dominio público",
    isIllustration: false,
    featured: false,
    createdAt: "2011-01-01",
  },
  {
    id: "preset-roman-still",
    telescopeId: "roman",
    src: commonsImage("Nancy_Grace_Roman_Space_Telescope_Illustrations_(Roman_Space_Telescope_Animation1_Still)_(flatter_cropped).jpg"),
    title: "Roman en el espacio",
    caption: "Ilustración del telescopio con su tubo, su parasol y sus paneles solares.",
    credit: "NASA / Goddard · Dominio público",
    isIllustration: true,
    featured: true,
    createdAt: "2026-08-30",
  },
  {
    id: "preset-roman-poster",
    telescopeId: "roman",
    src: commonsImage("Nancy-grace-roman-space-telescope-poster.png"),
    title: "Póster oficial de Roman",
    caption: "Póster de NASA dedicado a la misión Nancy Grace Roman.",
    credit: "NASA · Dominio público",
    isIllustration: true,
    featured: false,
    createdAt: "2026-08-30",
  },
];

export const PHOTO_SORTS = Object.freeze({ RECENT: "recent", FEATURED: "featured" });

export const PHOTO_SORT_OPTIONS = [
  { id: PHOTO_SORTS.RECENT, label: "Más recientes" },
  { id: PHOTO_SORTS.FEATURED, label: "Destacadas" },
];
