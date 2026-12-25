/**
 * Comparaciones de fotos entre telescopios / modos de observación.
 *
 * kind "image-pair": una imagen oficial que trae las dos vistas lado a lado
 *   (mitad izquierda = before, mitad derecha = after), ya alineadas por NASA/ESA.
 *   El visor recorta cada mitad, así el deslizador compara exactamente la misma zona.
 * kind "field-of-view": diagrama SVG a escala real del tamaño de cielo que cubre cada cámara.
 */

const commonsImage = (fileName, width = 1800) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;
const commonsPage = (fileName) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName.replace(/ /g, "_"))}`;

export const COMPARISON_VIEWS = Object.freeze({
  SLIDER: "slider",
  SIDE: "side",
  TOGGLE: "toggle",
});

export const COMPARISON_VIEW_OPTIONS = [
  { id: COMPARISON_VIEWS.SLIDER, icon: "⇆", label: "Deslizar" },
  { id: COMPARISON_VIEWS.SIDE, icon: "▥", label: "Lado a lado" },
  { id: COMPARISON_VIEWS.TOGGLE, icon: "⟳", label: "Alternar" },
];

const PILLARS_FILE = "Hubble and Webb Showcase the Pillars of Creation (Side by Side) (weic2216d).jpeg";
const RING_FILE = "Southern Ring Nebula (NIRCam and MIRI Images Side by Side).png";
const DEEP_FILE = "Webb’s First Deep Field (MIRI and NIRCam Images Side by Side).png";

export const telescopeComparisons = [
  {
    id: "pilares-creacion",
    kind: "image-pair",
    category: "Luz visible vs. luz infrarroja",
    title: "Pilares de la Creación",
    target: "Nebulosa del Águila (M16) · a unos 6.500 años luz",
    accent: "#f2c14e",
    image: {
      src: commonsImage(PILLARS_FILE),
      halfAspectRatio: "6780 / 6551",
      credit: "NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI)",
      license: "CC BY 4.0",
      sourceUrl: commonsPage(PILLARS_FILE),
    },
    before: { telescopeId: "hubble", label: "Hubble", mode: "Luz visible", year: 2014, kidsLabel: "Hubble ve los colores normales" },
    after: { telescopeId: "webb", label: "James Webb", mode: "Infrarrojo cercano", year: 2022, kidsLabel: "Webb ve el calorcito" },
    science: {
      summary:
        "La misma región fotografiada por Hubble en luz visible y por Webb en infrarrojo cercano. El polvo que en luz visible es opaco se vuelve casi transparente en infrarrojo.",
      changes: [
        "Las columnas de polvo dejan de ser muros oscuros y se ven translúcidas, con estructura interna.",
        "Aparecen miles de estrellas del fondo y del interior de la nebulosa que Hubble no podía ver.",
        "En los bordes de los pilares brillan puntos rojos: estrellas muy jóvenes, de apenas unos cientos de miles de años, que expulsan material.",
        "Casi no se ven galaxias de fondo: el polvo de la Vía Láctea sigue bloqueando la luz más lejana.",
      ],
      benefit:
        "Permite contar las estrellas recién formadas y medir cuánto gas y polvo queda, para afinar los modelos de cómo nacen las estrellas a lo largo de millones de años.",
    },
    kids: {
      summary:
        "¡Es el mismo lugar del espacio! Hubble lo ve con colores normales y Webb lo ve con «ojos de calor». Con esos ojos, las nubes de polvo se vuelven casi transparentes.",
      changes: [
        "Las torres de polvo parecen de humo en vez de piedra.",
        "Aparecen un montón de estrellitas que estaban escondidas.",
        "Los puntitos rojos son estrellas bebé que están naciendo.",
      ],
      benefit: "Así los científicos pueden contar cuántas estrellas bebé nacen en esta «guardería de estrellas».",
    },
  },
  {
    id: "anillo-sur",
    kind: "image-pair",
    category: "Infrarrojo cercano vs. infrarrojo medio",
    title: "Nebulosa del Anillo Sur",
    target: "NGC 3132 · a unos 2.500 años luz",
    accent: "#ff9b6b",
    image: {
      src: commonsImage(RING_FILE),
      halfAspectRatio: "4642 / 4310",
      credit: "NASA, ESA, CSA, STScI",
      license: "Dominio público",
      sourceUrl: commonsPage(RING_FILE),
    },
    before: { telescopeId: "webb", label: "Webb · NIRCam", mode: "Infrarrojo cercano", year: 2022, kidsLabel: "Webb con lentes de calor suave" },
    after: { telescopeId: "webb", label: "Webb · MIRI", mode: "Infrarrojo medio", year: 2022, kidsLabel: "Webb con lentes de calor fuerte" },
    science: {
      summary:
        "Dos cámaras del mismo telescopio. NIRCam (infrarrojo cercano) resalta el gas caliente y las estrellas; MIRI (infrarrojo medio) resalta el polvo frío.",
      changes: [
        "En NIRCam destacan las capas de gas expulsadas por la estrella y su fina estructura de filamentos.",
        "En MIRI aparece claramente una segunda estrella en el centro, envuelta en polvo: es la que creó la nebulosa.",
        "Los colores se invierten: el interior pasa de azul (gas caliente ionizado) a rojo (polvo).",
      ],
      benefit:
        "Combinar ambas vistas muestra cómo una estrella parecida al Sol muere y devuelve al espacio gas y polvo que formarán nuevas estrellas y planetas.",
    },
    kids: {
      summary:
        "Esta es una estrella que se está apagando y soltó una burbuja de gas, como un anillo de humo. Webb la mira con dos «lentes» distintos.",
      changes: [
        "Con un lente se ven las capas de gas como pétalos.",
        "Con el otro lente aparece una estrella escondida en el centro, que antes no se notaba.",
      ],
      benefit: "Así aprendemos qué le pasará a nuestro Sol cuando sea muy, muy viejito.",
    },
  },
  {
    id: "campo-profundo",
    kind: "image-pair",
    category: "Polvo vs. estrellas en el universo lejano",
    title: "Primer Campo Profundo de Webb",
    target: "Cúmulo de galaxias SMACS 0723",
    accent: "#78aaff",
    image: {
      src: commonsImage(DEEP_FILE),
      halfAspectRatio: "3158 / 4295",
      credit: "NASA, ESA, CSA, STScI",
      license: "Dominio público",
      sourceUrl: commonsPage(DEEP_FILE),
    },
    before: { telescopeId: "webb", label: "Webb · MIRI", mode: "Infrarrojo medio", year: 2022, kidsLabel: "Lente que ve el polvo" },
    after: { telescopeId: "webb", label: "Webb · NIRCam", mode: "Infrarrojo cercano", year: 2022, kidsLabel: "Lente que ve las estrellas" },
    science: {
      summary:
        "Un trozo de cielo del tamaño de un grano de arena sostenido con el brazo extendido, lleno de galaxias. MIRI y NIRCam revelan propiedades distintas de cada galaxia.",
      changes: [
        "En NIRCam se ven miles de galaxias nítidas y arcos deformados por la lente gravitacional del cúmulo.",
        "En MIRI las estrellas casi desaparecen y destacan las galaxias con mucho polvo.",
        "En MIRI, las galaxias azules tienen estrellas pero poco polvo; las rojas están envueltas en polvo espeso.",
      ],
      benefit:
        "Comparar ambas imágenes ayuda a estimar la edad, el polvo y la formación de estrellas de galaxias cuya luz viajó miles de millones de años.",
    },
    kids: {
      summary:
        "Cada lucecita de esta foto es una galaxia entera, ¡con millones de estrellas! Y todo cabe en un pedacito de cielo más chiquito que un granito de arena.",
      changes: [
        "Con un lente se ven muchísimas galaxias brillantes y algunas estiradas como fideos.",
        "Con el otro lente se ven las galaxias que tienen mucho polvo.",
      ],
      benefit: "Así los científicos saben qué galaxias son jóvenes, cuáles son viejas y cuáles tienen más polvo.",
    },
  },
  {
    id: "campo-amplio",
    kind: "field-of-view",
    category: "Campo amplio vs. detalle profundo",
    title: "¿Cuánto cielo cabe en una foto?",
    target: "Comparación a escala real del campo de visión",
    accent: "#b89cff",
    science: {
      summary:
        "Hubble y Webb toman imágenes muy detalladas de zonas pequeñas del cielo. Roman tiene un espejo del tamaño del de Hubble, pero su cámara de campo amplio cubre unos 0,28 grados cuadrados en una sola toma.",
      changes: [
        "Roman cubre un área unas 200 veces mayor que la cámara infrarroja WFC3/IR de Hubble, unas 90 veces la cámara ACS y alrededor de 100 veces la NIRCam de Webb.",
        "Su cámara tiene 18 detectores de 4096 × 4096 píxeles, unos 300 megapíxeles por toma.",
        "Webb sigue siendo el más sensible para objetos débiles y lejanos; Hubble, el único con luz ultravioleta.",
      ],
      benefit:
        "Los sondeos de campo amplio permiten medir millones de galaxias y estrellas con buena resolución: ideal para estudiar la energía oscura y encontrar exoplanetas por microlente. Hubble y Webb después examinan en detalle lo más interesante.",
    },
    kids: {
      summary:
        "Hubble y Webb son como lupas: ven poquito cielo pero con muchísimo detalle. Roman es como una cámara panorámica: ¡en una sola foto ve un pedazo de cielo más grande que la Luna llena!",
      changes: [
        "Si la foto de Hubble fuera una estampilla, la de Roman sería como una hoja grande de cuaderno.",
        "Los cuadritos chiquititos del dibujo son lo que ven Hubble y Webb en una foto.",
      ],
      benefit: "Roman hace el mapa grande y Hubble y Webb hacen zoom en las partes más interesantes. ¡Trabajan en equipo!",
    },
    /* Tamaños en grados. 1 grado = el ancho de tu dedo meñique con el brazo extendido, aprox. */
    footprints: [
      { id: "roman", telescopeId: "roman", label: "Roman · WFI", detectorDeg: 0.125, areaSqDeg: 0.281 },
      { id: "hubble-acs", telescopeId: "hubble", label: "Hubble · ACS", widthDeg: 202 / 3600, heightDeg: 202 / 3600, areaSqDeg: 0.0031 },
      { id: "hubble-ir", telescopeId: "hubble", label: "Hubble · WFC3/IR", widthDeg: 123 / 3600, heightDeg: 136 / 3600, areaSqDeg: 0.0013 },
      { id: "webb-nircam", telescopeId: "webb", label: "Webb · NIRCam", moduleDeg: 2.2 / 60, gapDeg: 44 / 3600, areaSqDeg: 0.0027 },
    ],
    moonDiameterDeg: 0.5,
  },
];
