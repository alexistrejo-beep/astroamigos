/**
 * Progresión Hubble → James Webb ("de la vista clásica a la vista infrarroja").
 *
 * Imágenes servidas directamente desde los archivos oficiales de ESA/Hubble y ESA/Webb
 * (cdn.esahubble.org / cdn.esawebb.org), licencia CC BY 4.0 con el crédito indicado.
 *
 * ALINEACIÓN (`align`): las dos fotos se superponen en el "espacio" de la foto de Hubble.
 *  - base:  tamaño en píxeles de la foto de Hubble (versión "screen" de 1280 px de ancho).
 *  - frame: [x, y, ancho, alto] → la zona que se muestra (donde hay datos de los dos telescopios).
 *  - webb:  dónde cae la foto de Webb en ese espacio: esquina superior izquierda (x, y), tamaño (w, h)
 *           y rotación en grados alrededor de esa esquina.
 * Valores calculados con puntos de referencia (estrellas y bordes de nubes) y verificados superponiendo
 * las dos imágenes al 50 %. Si cambias una imagen por otra de distinto encuadre, quita `align`
 * y el visor usará un recorte centrado (object-fit: cover).
 */

const hubbleImage = (id) => ({
  src: `https://cdn.esahubble.org/archives/images/screen/${id}.jpg`,
  pageUrl: `https://esahubble.org/images/${id}/`,
});
const webbImage = (id) => ({
  src: `https://cdn.esawebb.org/archives/images/screen/${id}.jpg`,
  pageUrl: `https://esawebb.org/images/${id}/`,
});

/**
 * Dominios oficiales aceptados para URLs que se prueben a mano (además de archivos cargados en la sesión).
 * Se acepta el dominio exacto o cualquier subdominio (p. ej. "cdn.esawebb.org", "assets.science.nasa.gov").
 */
export const OFFICIAL_IMAGE_DOMAINS = [
  "nasa.gov",
  "esa.int",
  "esahubble.org",
  "esawebb.org",
  "spacetelescope.org",
  "stsci.edu",
  "stsci-opo.org",
  "webbtelescope.org",
  "hubblesite.org",
];

export const PROGRESSION_SPEEDS = [
  { id: "slow", label: "Lenta", duration: 12000 },
  { id: "normal", label: "Normal", duration: 7000 },
  { id: "fast", label: "Rápida", duration: 3500 },
];

export const hubbleWebbProgression = [
  {
    id: "pilares",
    title: "Pilares de la Creación",
    target: "Nebulosa del Águila (M16) · a unos 6.500 años luz",
    accent: "#f2c14e",
    hubble: {
      ...hubbleImage("heic1501a"),
      year: 2014,
      instrument: "WFC3 · luz visible",
      credit: "NASA, ESA y Hubble Heritage Team (STScI/AURA)",
      license: "CC BY 4.0",
    },
    webb: {
      ...webbImage("weic2216a"),
      year: 2022,
      instrument: "NIRCam · infrarrojo cercano",
      credit: "NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer y A. Pagan (STScI)",
      license: "CC BY 4.0",
    },
    align: { base: [1280, 1335], frame: [280, 160, 680, 1040], webb: { x: -293.7, y: 722.6, w: 1187.7, h: 1187.7, rotate: -37.8 } },
    edgeNote: "En las esquinas superiores, fuera del campo de Webb, se sigue viendo la foto de Hubble.",
    science: {
      summary:
        "Columnas de gas frío y polvo donde nacen estrellas. En luz visible el polvo es opaco; el infrarrojo cercano de Webb lo atraviesa y deja ver lo que pasa dentro y detrás.",
      reveals: [
        { at: 20, text: "El polvo deja de ser una pared marrón y se vuelve translúcido, con estructura interna." },
        { at: 45, text: "Aparecen miles de estrellas del fondo y del interior de la nebulosa que Hubble no captaba." },
        { at: 70, text: "Las manchas rojas en las puntas son chorros de estrellas recién nacidas, de apenas unos cientos de miles de años." },
        { at: 95, text: "Casi no se ven galaxias de fondo: el polvo de la Vía Láctea sigue bloqueando la luz más lejana." },
      ],
      benefit: "Permite contar las estrellas en formación y medir cuánto gas queda, para afinar los modelos de cómo nacen las estrellas.",
    },
    kids: {
      summary: "Son torres de polvo gigantes donde nacen estrellas. Hubble las ve como nosotros; Webb las mira con «ojos de calor» y ve a través del polvo.",
      reveals: [
        { at: 20, text: "¡Las torres se vuelven como de humo!" },
        { at: 45, text: "Aparecen un montón de estrellitas escondidas." },
        { at: 70, text: "Los puntitos rojos son estrellas bebé." },
        { at: 95, text: "Así se ve la «guardería de estrellas» con los ojos de Webb." },
      ],
      benefit: "Los científicos pueden contar cuántas estrellas bebé están naciendo.",
    },
  },
  {
    id: "carina",
    title: "Nebulosa de Carina",
    target: "NGC 3324 · los «Acantilados Cósmicos» · a unos 7.500 años luz",
    accent: "#78aaff",
    hubble: {
      ...hubbleImage("opo0834a"),
      year: 2008,
      instrument: "Luz visible",
      credit: "NASA, ESA y The Hubble Heritage Team (STScI/AURA)",
      license: "CC BY 4.0",
    },
    webb: {
      ...webbImage("weic2205a"),
      year: 2022,
      instrument: "NIRCam · infrarrojo cercano",
      credit: "NASA, ESA, CSA y STScI",
      license: "CC BY 4.0",
    },
    align: { base: [1280, 502], frame: [96, 50, 1152, 452], webb: { x: 73.1, y: 38.6, w: 1438.8, h: 832.9, rotate: -2.31 } },
    science: {
      summary:
        "El borde de una cavidad de gas tallada por la radiación ultravioleta y los vientos de estrellas jóvenes y masivas que están fuera de la imagen, más arriba.",
      reveals: [
        { at: 20, text: "El cielo azul se llena de estrellas: el gas brillante deja de tapar las del fondo." },
        { at: 45, text: "Dentro de la «montaña» aparecen cientos de estrellas nuevas que estaban ocultas por el polvo." },
        { at: 70, text: "Se ven chorros y burbujas de estrellas en formación que la vista visible no mostraba." },
        { at: 95, text: "El «vapor» sobre los acantilados es gas ionizado y polvo que la radiación va arrancando." },
      ],
      benefit: "Permite estudiar las primeras etapas de la formación estelar, que duran poco y suelen quedar escondidas en el polvo.",
    },
    kids: {
      summary: "Parece una cordillera con un cielo lleno de estrellas. En realidad es una nube enorme que la luz de estrellas grandes va «gastando», como el viento a una montaña de arena.",
      reveals: [
        { at: 20, text: "¡El cielo se llena de estrellas!" },
        { at: 45, text: "Dentro de las montañas hay estrellas bebé escondidas." },
        { at: 70, text: "Algunas estrellitas soplan chorros, como pequeños volcanes." },
        { at: 95, text: "Arriba de las montañas sale «vapor» de gas y polvo." },
      ],
      benefit: "Así sabemos cómo eran las estrellas cuando eran recién nacidas, ¡como ver fotos de bebé!",
    },
  },
  {
    id: "quinteto",
    title: "Galaxias en interacción",
    target: "Quinteto de Stephan · a unos 290 millones de años luz",
    accent: "#ff9b6b",
    hubble: {
      ...hubbleImage("heic0910i"),
      year: 2009,
      instrument: "WFC3 · luz visible",
      credit: "NASA, ESA y Hubble SM4 ERO Team",
      license: "CC BY 4.0",
    },
    webb: {
      ...webbImage("weic2208a"),
      year: 2022,
      instrument: "NIRCam + MIRI · infrarrojo cercano y medio",
      credit: "NASA, ESA, CSA y STScI",
      license: "CC BY 4.0",
    },
    align: { base: [1280, 1427], frame: [0, 4, 1280, 1420], webb: { x: 174.9, y: -627.9, w: 2024.8, h: 1941, rotate: 26.6 } },
    science: {
      summary:
        "Cuatro de estas cinco galaxias se acercan y chocan entre sí. La quinta, la azulada (NGC 7320), está mucho más cerca de nosotros: unos 40 millones de años luz.",
      reveals: [
        { at: 20, text: "El fondo se llena de miles de galaxias lejanas que en luz visible eran casi invisibles." },
        { at: 45, text: "Las colas y arcos de gas arrancados por los choques se ven con mucho más detalle." },
        { at: 70, text: "En rojo-anaranjado aparecen nubes de polvo y zonas de formación de estrellas encendidas por la colisión." },
        { at: 95, text: "En la galaxia de arriba (NGC 7319), MIRI detectó la región alrededor de un agujero negro supermasivo activo." },
      ],
      benefit: "Es un laboratorio cercano para entender cómo los choques entre galaxias encienden estrellas y alimentan agujeros negros, algo muy común en el universo joven.",
    },
    kids: {
      summary: "¡Son galaxias que se están chocando! Cada una tiene miles de millones de estrellas. Cuando chocan, se estiran y se mezclan como masa de galletas.",
      reveals: [
        { at: 20, text: "Detrás aparecen un montón de galaxias más, ¡como confites!" },
        { at: 45, text: "Se ven las «colas» que quedan cuando las galaxias se empujan." },
        { at: 70, text: "Las nubes naranjas son lugares donde nacen estrellas nuevas." },
        { at: 95, text: "Arriba hay un agujero negro gigante «comiendo» gas." },
      ],
      benefit: "Así aprendemos qué pasa cuando las galaxias chocan. ¡Nuestra Vía Láctea va a chocar algún día con Andrómeda!",
    },
  },
  {
    id: "orion-barra",
    title: "Barra de Orión",
    target: "Nebulosa de Orión (M42) · a unos 1.350 años luz · mismo encuadre oficial",
    accent: "#b89cff",
    hubble: {
      ...webbImage("weic2315d"),
      year: 2006,
      instrument: "ACS · luz visible",
      credit: "ESA/Hubble y NASA, M. Robberto (STScI/ESA) y Hubble Space Telescope Orion Treasury Project Team",
      license: "CC BY 4.0",
    },
    webb: {
      ...webbImage("weic2315b"),
      year: 2023,
      instrument: "NIRCam · infrarrojo cercano",
      credit: "ESA/Webb, NASA, CSA, M. Zamani (ESA/Webb) y equipo PDRs4All ERS",
      license: "CC BY 4.0",
    },
    align: { base: [1280, 1423], frame: [0, 0, 1280, 1423], webb: { x: 0, y: 0, w: 1280, h: 1423, rotate: 0 } },
    science: {
      summary:
        "Una pared de gas y polvo iluminada por las estrellas del Trapecio. ESA publicó las dos vistas con el mismo encuadre, así que el divisor compara exactamente la misma zona.",
      reveals: [
        { at: 20, text: "Los velos rosados se convierten en filamentos finísimos de polvo y gas." },
        { at: 45, text: "La «barra» diagonal aparece como un frente nítido donde la radiación choca con la nube." },
        { at: 70, text: "Aparecen estrellas jóvenes que estaban escondidas dentro del polvo." },
        { at: 95, text: "Webb estudió aquí discos donde se forman planetas y halló la molécula CH₃⁺, clave en la química del carbono." },
      ],
      benefit: "Ayuda a entender cómo la radiación de estrellas masivas afecta a los discos donde nacen planetas, como pasó en nuestro propio sistema solar.",
    },
    kids: {
      summary: "Es una pared de nube que las estrellas grandes van «tallando» con su luz, como el agua que talla una roca.",
      reveals: [
        { at: 20, text: "Las nubes rosadas se vuelven hilos finitos." },
        { at: 45, text: "Aparece una línea brillante, como una ola de luz." },
        { at: 70, text: "Hay estrellitas que estaban escondidas." },
        { at: 95, text: "Ahí se están armando planetas nuevos." },
      ],
      benefit: "Así entendemos cómo nacieron los planetas, ¡incluida la Tierra!",
    },
  },
];
