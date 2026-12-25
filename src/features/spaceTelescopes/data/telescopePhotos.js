/**
 * Fotos TOMADAS POR cada telescopio, para el Estudio de comparación.
 *
 * Cómo asignar o reemplazar una imagen:
 *  - URL remota: cambia `src` por otra dirección https://… (o usa `commonsImage("Archivo.jpg")`).
 *  - Archivo local: copia la imagen a `public/telescopios/` y pon `src: "/telescopios/mi-foto.jpg"`.
 *  - Desde el navegador: el Estudio permite subir un archivo o pegar una URL; esas fotos se guardan
 *    en el almacén compartido de telescopios (localStorage o Firebase si está configurado).
 *
 * Campos: `targetId` agrupa fotos del mismo objeto; `alignGroup` marca fotos con el MISMO encuadre
 * (alineadas por la agencia), ideales para el divisor. `focus` = object-position al recortar.
 * `thumb` (opcional) = versión pequeña para las miniaturas; si falta se usa `src`.
 */

const commonsImage = (fileName, width = 1600) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;
const commonsPage = (fileName) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName.replace(/ /g, "_"))}`;

const fromCommons = (fileName, width) => ({
  src: commonsImage(fileName, width),
  thumb: commonsImage(fileName, 240), // miniatura liviana para el selector
  sourceUrl: commonsPage(fileName),
});

/* ------------------------------------------------------------------ */
/* Fichas de los tres telescopios                                       */
/* ------------------------------------------------------------------ */
export const COMPARE_TELESCOPES = [
  {
    id: "hubble",
    name: "Hubble",
    fullName: "Telescopio Espacial Hubble",
    band: "Luz visible",
    bandDetail: "Ultravioleta, visible e infrarrojo cercano (0,1–2,5 µm)",
    mirror: "2,4 m",
    since: 1990,
    accent: "#f2c14e",
    icon: "👁️",
    kidsBand: "Ve los colores como nuestros ojos",
  },
  {
    id: "webb",
    name: "James Webb",
    fullName: "Telescopio Espacial James Webb",
    band: "Luz infrarroja",
    bandDetail: "Infrarrojo cercano y medio (0,6–28 µm)",
    mirror: "6,5 m",
    since: 2021,
    accent: "#ff9b6b",
    icon: "🔥",
    kidsBand: "Ve el «calorcito» que nuestros ojos no ven",
  },
  {
    id: "roman",
    name: "Nancy Grace Roman",
    fullName: "Telescopio Espacial Nancy Grace Roman",
    band: "Campo amplio",
    bandDetail: "Visible e infrarrojo cercano (0,48–2,3 µm) con un campo ~100 veces mayor que la cámara infrarroja de Hubble",
    mirror: "2,4 m",
    since: 2026,
    accent: "#b89cff",
    icon: "🖼️",
    kidsBand: "Saca fotos gigantes de muchísimo cielo a la vez",
  },
];

/* ------------------------------------------------------------------ */
/* Objetos fotografiados                                                */
/* ------------------------------------------------------------------ */
export const COMPARE_TARGETS = [
  {
    id: "orion",
    name: "Nebulosa de Orión",
    detail: "M42 · a unos 1.350 años luz",
    science: "La guardería de estrellas más cercana a la Tierra: gas iluminado por las estrellas jóvenes del Trapecio y miles de protoestrellas escondidas en el polvo.",
    kids: "Es una nube enorme donde nacen estrellas. ¡Se puede ver con binoculares en la espada de Orión!",
  },
  {
    id: "orion-bar",
    name: "Barra de Orión",
    detail: "Región interior de M42 · mismo encuadre",
    science: "Una pared de gas y polvo esculpida por la radiación del Trapecio. ESA publicó las dos vistas con el mismo encuadre, así el divisor compara exactamente la misma zona.",
    kids: "Es una «pared» de nube que las estrellas grandes van gastando con su luz, como el agua que talla una roca.",
  },
  {
    id: "pilares",
    name: "Pilares de la Creación",
    detail: "Nebulosa del Águila (M16) · a unos 6.500 años luz",
    science: "Columnas de gas frío y polvo donde se forman estrellas nuevas, erosionadas por la radiación de estrellas masivas cercanas.",
    kids: "Son torres de polvo y gas más grandes que todo nuestro sistema solar. Adentro nacen estrellas.",
  },
  {
    id: "campo-profundo",
    name: "Campos profundos",
    detail: "Miles de galaxias lejanas · cada telescopio mira un trozo distinto",
    science: "Atención: no es el mismo trozo de cielo. Hubble (Campo Ultraprofundo, Fornax), Webb (cúmulo SMACS 0723) y Roman (simulación oficial de NASA) muestran cuánto ve cada uno en una toma profunda.",
    kids: "Cada puntito es una galaxia con millones de estrellas. Cada telescopio miró un pedacito distinto del cielo.",
  },
  {
    id: "anillo-sur",
    name: "Nebulosa del Anillo Sur",
    detail: "NGC 3132 · a unos 2.500 años luz",
    science: "Una nebulosa planetaria: las capas que expulsó una estrella parecida al Sol al final de su vida.",
    kids: "Es una estrella viejita que soltó su «abrigo» de gas, como un anillo de humo.",
  },
];

/* ------------------------------------------------------------------ */
/* Fotos (todas oficiales; dominio público salvo indicación CC BY 4.0)   */
/* ------------------------------------------------------------------ */
const PD = "Dominio público";
const CCBY = "CC BY 4.0";

export const telescopePhotos = [
  /* ---------- Hubble ---------- */
  {
    id: "hubble-orion",
    telescopeId: "hubble",
    targetId: "orion",
    title: "Nebulosa de Orión (mosaico)",
    caption: "Uno de los retratos más detallados jamás hechos: 105 órbitas de Hubble y todas sus cámaras a la vez.",
    year: 2006,
    instrument: "ACS / WFPC2",
    aspectRatio: 1,
    focus: "50% 45%",
    credit: "NASA, ESA, M. Robberto (STScI/ESA) y Hubble Space Telescope Orion Treasury Project Team",
    license: PD,
    ...fromCommons("Orion Nebula - Hubble 2006 mosaic 18000.jpg", 1800),
  },
  {
    id: "hubble-orion-bar",
    telescopeId: "hubble",
    targetId: "orion-bar",
    alignGroup: "orion-bar",
    title: "Barra de Orión en luz visible",
    caption: "Recorte del mosaico de 2006: el gas brilla iluminado por el cúmulo del Trapecio.",
    year: 2006,
    instrument: "ACS",
    aspectRatio: 4049 / 4500,
    credit: "ESA/Hubble y NASA, M. Robberto (STScI/ESA) y Hubble Space Telescope Orion Treasury Project Team",
    license: CCBY,
    ...fromCommons("The Orion Bar region (Hubble image) (weic2315d).jpg"),
  },
  {
    id: "hubble-pilares",
    telescopeId: "hubble",
    targetId: "pilares",
    title: "Pilares de la Creación (2014)",
    caption: "La versión de alta resolución tomada 19 años después de la foto original de 1995.",
    year: 2014,
    instrument: "WFC3/UVIS",
    aspectRatio: 6780 / 7071,
    credit: "NASA, ESA y Hubble Heritage Team (STScI/AURA)",
    license: PD,
    ...fromCommons("Pillars of creation 2014 HST WFC3-UVIS full-res denoised.jpg"),
  },
  {
    id: "hubble-campo-profundo",
    telescopeId: "hubble",
    targetId: "campo-profundo",
    title: "Campo Ultraprofundo de Hubble",
    caption: "Unas 10.000 galaxias en un trozo de cielo diminuto de la constelación de Fornax (versión 2014 con ultravioleta).",
    year: 2014,
    instrument: "ACS / WFC3",
    aspectRatio: 2300 / 2100,
    credit: "NASA, ESA, H. Teplitz y M. Rafelski (IPAC/Caltech), A. Koekemoer (STScI), R. Windhorst (ASU) y Z. Levay (STScI)",
    license: PD,
    ...fromCommons("NASA-HS201427a-HubbleUltraDeepField2014-20140603.jpg"),
  },
  {
    id: "hubble-anillo-sur",
    telescopeId: "hubble",
    targetId: "anillo-sur",
    title: "NGC 3132 en luz visible",
    caption: "Imagen del programa Hubble Heritage: el gas expulsado forma capas alrededor de la estrella central.",
    year: 1998,
    instrument: "WFPC2",
    aspectRatio: 935 / 700,
    credit: "NASA y Hubble Heritage Team (STScI/AURA)",
    license: PD,
    ...fromCommons("NGC 3132.jpg", 935),
  },

  /* ---------- James Webb ---------- */
  {
    id: "webb-orion",
    telescopeId: "webb",
    targetId: "orion",
    title: "Nebulosa de Orión en infrarrojo",
    caption: "Vista amplia de NIRCam del interior de Orión, con la Barra cruzando en diagonal.",
    year: 2023,
    instrument: "NIRCam",
    aspectRatio: 6595 / 4700,
    credit: "ESA/Webb, NASA, CSA, M. Zamani (ESA/Webb) y equipo PDRs4All ERS",
    license: CCBY,
    ...fromCommons("Webb studies the Orion Nebula (weic2315a).jpg"),
  },
  {
    id: "webb-orion-bar",
    telescopeId: "webb",
    targetId: "orion-bar",
    alignGroup: "orion-bar",
    title: "Barra de Orión en infrarrojo",
    caption: "El mismo encuadre que la vista de Hubble: aparecen filamentos de polvo, estrellas ocultas y discos protoplanetarios.",
    year: 2023,
    instrument: "NIRCam",
    aspectRatio: 4049 / 4500,
    credit: "ESA/Webb, NASA, CSA, M. Zamani (ESA/Webb) y equipo PDRs4All ERS",
    license: CCBY,
    ...fromCommons("The Orion Bar region (NIRCam image) (weic2315b).jpg"),
  },
  {
    id: "webb-pilares",
    telescopeId: "webb",
    targetId: "pilares",
    title: "Pilares de la Creación en infrarrojo",
    caption: "Con NIRCam el polvo se vuelve translúcido y aparecen miles de estrellas y protoestrellas rojas en los bordes.",
    year: 2022,
    instrument: "NIRCam",
    aspectRatio: 8423 / 14589,
    focus: "50% 38%",
    credit: "NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer y A. Pagan (STScI)",
    license: PD,
    ...fromCommons("Pillars of Creation (NIRCam Image).jpg", 1200),
  },
  {
    id: "webb-campo-profundo",
    telescopeId: "webb",
    targetId: "campo-profundo",
    title: "Primer Campo Profundo de Webb",
    caption: "Cúmulo SMACS 0723: miles de galaxias y arcos deformados por la lente gravitacional, en 12,5 horas.",
    year: 2022,
    instrument: "NIRCam",
    aspectRatio: 4537 / 4630,
    credit: "NASA, ESA, CSA y STScI",
    license: PD,
    ...fromCommons("Webb's First Deep Field.jpg"),
  },
  {
    id: "webb-anillo-sur",
    telescopeId: "webb",
    targetId: "anillo-sur",
    title: "Anillo Sur en infrarrojo cercano",
    caption: "NIRCam revela las capas de gas y una estructura de filamentos que Hubble no distinguía.",
    year: 2022,
    instrument: "NIRCam",
    aspectRatio: 4833 / 4501,
    credit: "NASA, ESA, CSA y STScI",
    license: PD,
    ...fromCommons("Southern Ring Nebula (NIRCam Image).png"),
  },

  /* ---------- Nancy Grace Roman ---------- */
  {
    id: "roman-orion",
    telescopeId: "roman",
    targetId: "orion",
    title: "Nebulosa de Orión (primeras imágenes)",
    caption: "Ocho campos de visión unidos, tomados en solo 11 horas durante la puesta en marcha. A telescopios anteriores les habría llevado semanas.",
    year: 2026,
    instrument: "Wide Field Instrument",
    aspectRatio: 25826 / 23637,
    focus: "50% 45%",
    credit: "NASA, STScI, Caltech/IPAC; procesamiento: J. DePasquale (STScI), R. Hurt (Caltech/IPAC) y A. Pagan (STScI)",
    license: PD,
    ...fromCommons("Orion Nebula (1532485 - 50-Cropped).jpg", 1800),
  },
  {
    id: "roman-orion-cuenco",
    telescopeId: "roman",
    targetId: "orion",
    title: "El «cuenco» de Orión",
    caption: "Detalle de la cavidad tallada por los vientos de las estrellas del centro.",
    year: 2026,
    instrument: "Wide Field Instrument",
    aspectRatio: 1280 / 720,
    credit: "NASA, STScI, Caltech/IPAC; procesamiento: J. DePasquale, R. Hurt y A. Pagan",
    license: PD,
    ...fromCommons("Roman Orion Main Chasm.jpg", 1280),
  },
  {
    id: "roman-orion-chorros",
    telescopeId: "roman",
    targetId: "orion",
    title: "Estrellas escondidas y chorros",
    caption: "Zoom a una zona con estrellas muy embebidas en el polvo y chorros Herbig-Haro.",
    year: 2026,
    instrument: "Wide Field Instrument",
    aspectRatio: 1280 / 719,
    credit: "NASA, STScI, Caltech/IPAC; procesamiento: J. DePasquale, R. Hurt y A. Pagan",
    license: PD,
    ...fromCommons("Roman Orion Star-Forming Region.jpg", 1280),
  },
  {
    id: "roman-campo-profundo-sim",
    telescopeId: "roman",
    targetId: "campo-profundo",
    simulated: true,
    title: "Campo ultraprofundo (simulación)",
    caption: "Simulación oficial previa al lanzamiento: lo que Roman puede captar en una sola toma profunda.",
    year: 2023,
    instrument: "Simulación del Wide Field Instrument",
    aspectRatio: 3840 / 2160,
    credit: "NASA / Goddard Space Flight Center (simulación)",
    license: PD,
    ...fromCommons("The Roman Space Telescope's Simulated Ultra-Deep Field Image (SVS13921).jpg"),
  },
];

/* ------------------------------------------------------------------ */
/* Explicaciones por PAR de telescopios                                 */
/* La clave usa los dos ids en orden alfabético: "hubble|webb", etc.     */
/* ------------------------------------------------------------------ */
export const PAIR_PRESETS = [
  { id: "hubble|webb", left: "hubble", right: "webb", label: "Hubble vs. James Webb" },
  { id: "roman|webb", left: "webb", right: "roman", label: "James Webb vs. Roman" },
  { id: "hubble|roman", left: "hubble", right: "roman", label: "Hubble vs. Roman" },
];

export const PAIR_EXPLANATIONS = {
  "hubble|webb": {
    science: {
      difference:
        "Hubble observa sobre todo luz visible y ultravioleta con un espejo de 2,4 m; Webb observa infrarrojo con un espejo de 6,5 m (unas 6 veces más superficie). El polvo que en luz visible es una pared oscura se vuelve casi transparente en infrarrojo: aparecen estrellas embebidas, protoestrellas y galaxias de fondo.",
      benefit:
        "Combinadas, Hubble muestra el gas ionizado y su química en luz visible, y Webb revela lo que está escondido dentro del polvo y la luz de las galaxias más lejanas, que la expansión del universo desplazó al infrarrojo.",
    },
    kids: {
      difference:
        "Hubble mira con ojos parecidos a los nuestros. Webb mira con «ojos de calor». El polvo del espacio es como una cortina: Hubble no puede ver detrás, ¡pero Webb sí!",
      benefit: "Así descubrimos estrellas bebé que estaban escondidas y galaxias tan lejanas que su luz viajó muchísimo tiempo.",
    },
  },
  "roman|webb": {
    science: {
      difference:
        "Webb es un zoom profundo: capta detalle y objetos muy débiles en un campo pequeño. Roman tiene un campo de 0,28 grados cuadrados, muchas veces más cielo por toma, aunque con un espejo más chico (2,4 m) y sin infrarrojo medio.",
      benefit:
        "Roman hace el «mapa»: censos de millones de galaxias para estudiar la energía oscura y búsquedas de exoplanetas por microlente. Webb hace el «seguimiento»: apunta a los objetos más interesantes que Roman encuentra y los estudia en detalle con espectroscopía.",
    },
    kids: {
      difference: "Roman es como una cámara panorámica que saca fotos gigantes. Webb es como una lupa súper potente que mira un pedacito muy de cerca.",
      benefit: "Roman encuentra cosas interesantes en su foto enorme, y Webb se acerca para mirarlas con lupa. ¡Trabajan en equipo!",
    },
  },
  "hubble|roman": {
    science: {
      difference:
        "Ambos tienen un espejo de 2,4 m, así que en el infrarrojo cercano su nitidez es parecida. La gran diferencia es el campo: el instrumento de Roman cubre unas 100 veces más cielo que la cámara infrarroja de Hubble. Hubble, en cambio, puede ver el ultravioleta, que Roman no observa.",
      benefit:
        "Lo que a Hubble le llevaría años de mosaicos, Roman lo hace en días o semanas. Orión es un ejemplo: Hubble necesitó 105 órbitas para su mosaico de 2006; Roman unió 8 campos en 11 horas. Así se pueden hacer censos de estrellas, galaxias y supernovas a gran escala.",
    },
    kids: {
      difference: "Tienen «ojos» del mismo tamaño, pero Roman tiene un modo panorámico: en una sola foto entra muchísimo más cielo.",
      benefit: "Roman puede fotografiar en un ratito lo que a Hubble le llevaba muchísimo tiempo. ¡Como pintar con un rodillo en vez de con un pincel!",
    },
  },
};

export const COMPARE_VIEWS = Object.freeze({ SPLIT: "split", SIDE: "side" });

export const COMPARE_VIEW_OPTIONS = [
  { id: COMPARE_VIEWS.SPLIT, icon: "⇆", label: "Divisor / revelar" },
  { id: COMPARE_VIEWS.SIDE, icon: "▥", label: "Lado a lado" },
];
