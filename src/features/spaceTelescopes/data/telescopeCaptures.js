/**
 * Fotos astronómicas tomadas CON telescopios, para el visor partido (SplitTelescopePhotoViewer).
 *
 * kind "pair"   → dos vistas de la misma región (antes / después).
 *   image.layout "composite": una sola imagen oficial con las dos vistas lado a lado (mitad izq. = antes).
 *   image.layout "separate":  dos archivos (beforeSrc / afterSrc), p. ej. fotos cargadas por el usuario.
 * kind "reveal" → una sola foto: el "antes" es una vista monocroma simulada con filtros CSS,
 *   que recuerda que los detectores registran en blanco y negro y el color se asigna después.
 */
import { telescopeComparisons } from "./telescopeComparisons";

const commonsImage = (fileName, width = 1800) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;
const commonsPage = (fileName) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName.replace(/ /g, "_"))}`;

/* Los pares oficiales ya verificados en las comparaciones se reutilizan aquí (sin duplicar datos). */
const pairCaptures = telescopeComparisons
  .filter((comparison) => comparison.kind === "image-pair")
  .map((comparison) => ({
    id: `pair-${comparison.id}`,
    kind: "pair",
    title: comparison.title,
    target: comparison.target,
    category: comparison.category,
    accent: comparison.accent,
    image: {
      layout: "composite",
      src: comparison.image.src,
      aspectRatio: comparison.image.halfAspectRatio,
      credit: comparison.image.credit,
      license: comparison.image.license,
      sourceUrl: comparison.image.sourceUrl,
    },
    before: { label: `${comparison.before.label} · ${comparison.before.mode}`, kidsLabel: comparison.before.kidsLabel },
    after: { label: `${comparison.after.label} · ${comparison.after.mode}`, kidsLabel: comparison.after.kidsLabel },
    description: { science: comparison.science.summary, kids: comparison.kids.summary },
  }));

const CLIFFS_FILE = "NASA’s Webb Reveals Cosmic Cliffs, Glittering Landscape of Star Birth.jpg";
const UDF_FILE = "NASA-HS201427a-HubbleUltraDeepField2014-20140603.jpg";

const revealCaptures = [
  {
    id: "reveal-acantilados-cosmicos",
    kind: "reveal",
    title: "Acantilados cósmicos",
    target: "Nebulosa de Carina (NGC 3324) · a unos 7.600 años luz",
    category: "Webb · NIRCam · 2022",
    accent: "#f2c14e",
    image: {
      layout: "single",
      src: commonsImage(CLIFFS_FILE, 2000),
      aspectRatio: "14575 / 8441",
      credit: "NASA, ESA, CSA, STScI",
      license: "Dominio público",
      sourceUrl: commonsPage(CLIFFS_FILE),
    },
    before: { label: "Vista monocroma (simulada)", kidsLabel: "Sin colores" },
    after: { label: "Imagen final en color", kidsLabel: "¡Con colores!" },
    description: {
      science:
        "El borde de una región de formación estelar, esculpido por la radiación de estrellas jóvenes y masivas. Los detectores registran intensidad en blanco y negro con cada filtro; el color final se asigna combinando esos filtros.",
      kids:
        "Parecen montañas con un cielo lleno de estrellas, ¡pero son nubes gigantes de gas y polvo donde nacen estrellas! Las cámaras del telescopio sacan fotos en blanco y negro y después les ponen colores.",
    },
  },
  {
    id: "reveal-campo-ultraprofundo",
    kind: "reveal",
    title: "Campo Ultraprofundo de Hubble",
    target: "Constelación de Fornax · unas 10.000 galaxias",
    category: "Hubble · ultravioleta a infrarrojo · 2014",
    accent: "#78aaff",
    image: {
      layout: "single",
      src: commonsImage(UDF_FILE, 1800),
      aspectRatio: "2300 / 2100",
      credit: "NASA, ESA, H. Teplitz y M. Rafelski (IPAC/Caltech), A. Koekemoer (STScI), R. Windhorst (ASU), Z. Levay (STScI)",
      license: "Dominio público",
      sourceUrl: commonsPage(UDF_FILE),
    },
    before: { label: "Vista monocroma (simulada)", kidsLabel: "Sin colores" },
    after: { label: "Imagen final en color", kidsLabel: "¡Con colores!" },
    description: {
      science:
        "Una zona diminuta del cielo observada durante cientos de horas. Combina luz ultravioleta, visible e infrarroja cercana para mostrar galaxias en muchas etapas de la historia del universo.",
      kids:
        "Hubble miró muchísimo tiempo un pedacito de cielo que parecía vacío… ¡y encontró miles de galaxias! Cada manchita es una galaxia llena de estrellas.",
    },
  },
];

export const telescopeCaptures = [...pairCaptures, ...revealCaptures];

/** Velocidades del recorrido automático (ms para cruzar todo el ancho). */
export const SWEEP_SPEEDS = [
  { id: "slow", label: "Lenta", duration: 10000 },
  { id: "normal", label: "Normal", duration: 6000 },
  { id: "fast", label: "Rápida", duration: 3000 },
];

/** Posiciones rápidas de la división. */
export const SPLIT_PRESETS = [0, 50, 100];
