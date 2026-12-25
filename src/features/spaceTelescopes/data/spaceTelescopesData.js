/**
 * Fichas de los telescopios espaciales de AstroAmigos.
 * Fotos: NASA, dominio público, servidas desde Wikimedia Commons.
 * Si una foto no carga, la tarjeta muestra una ilustración SVG propia (TelescopeIllustration).
 *
 * Fechas en formato ISO (AAAA-MM-DD). Revisado: diciembre de 2026.
 */

const commonsImage = (fileName, width = 960) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;

export const EXPLANATION_MODES = Object.freeze({
  SCIENCE: "science",
  KIDS: "kids",
});

export const spaceTelescopes = [
  {
    id: "hubble",
    name: "Telescopio Espacial Hubble",
    shortName: "Hubble",
    nickname: "El veterano",
    accent: "#78aaff",
    agencies: "NASA · ESA",
    status: { label: "En operación", tone: "active", detail: "Desde 2024 funciona con un solo giroscopio para alargar su vida útil." },
    launch: { date: "1990-04-24", vehicle: "Transbordador espacial Discovery (STS-31)", site: "Centro Espacial Kennedy, Florida" },
    location: {
      label: "Órbita baja terrestre",
      detail: "A unos 515 km de altura; da una vuelta a la Tierra cada 95 minutos aproximadamente.",
      kids: "Da vueltas alrededor de la Tierra, muy por encima de las nubes.",
    },
    image: {
      src: commonsImage("Hubble_2009_close-up_2.jpg"),
      alt: "El telescopio Hubble, plateado y con dos paneles solares, flotando sobre la Tierra",
      credit: "Foto: NASA (misión STS-125, 2009) · Dominio público",
      isIllustration: false,
    },
    specs: [
      { label: "Espejo principal", value: "2,4 m de diámetro" },
      { label: "Tipo de luz", value: "Ultravioleta, visible e infrarrojo cercano" },
      { label: "Tamaño", value: "13,2 m de largo (como un autobús escolar)" },
      { label: "Masa", value: "≈ 11.000 kg" },
    ],
    instruments: [
      { name: "WFC3", description: "Cámara de campo amplio 3: imágenes en ultravioleta, visible e infrarrojo cercano." },
      { name: "ACS", description: "Cámara avanzada para sondeos del cielo profundo." },
      { name: "COS", description: "Espectrógrafo de orígenes cósmicos, para luz ultravioleta." },
      { name: "STIS", description: "Espectrógrafo que analiza la composición de estrellas, gas y atmósferas." },
    ],
    science: {
      summary:
        "Hubble fue el primer gran observatorio óptico en el espacio. Al estar sobre la atmósfera evita la turbulencia que hace titilar las estrellas y puede captar luz ultravioleta, que el aire bloquea.",
      paragraphs: [
        "Usa un diseño reflector Ritchey-Chrétien con un espejo primario de 2,4 m. Poco después del lanzamiento se descubrió un defecto de curvatura (aberración esférica) que se corrigió en 1993 con la primera misión de servicio.",
        "Es el único telescopio espacial diseñado para ser reparado por astronautas: cinco misiones del transbordador (1993–2009) cambiaron instrumentos, giroscopios y baterías.",
      ],
    },
    kids: {
      summary:
        "Hubble es como un ojo gigante que da vueltas alrededor de la Tierra. Como está más arriba que el aire, ve las estrellas clarísimas, ¡sin que titilen!",
      comparison: "Es tan largo como un autobús escolar.",
      funFacts: [
        "Da una vuelta completa a la Tierra en lo que dura una película.",
        "Unos astronautas viajaron 5 veces para arreglarlo, como mecánicos del espacio.",
        "Sacó fotos de galaxias tan lejanas que parecen granitos de arena brillantes.",
      ],
    },
    benefits: [
      {
        icon: "📏",
        title: "Medir el tamaño del universo",
        science: "Midió con gran precisión la tasa de expansión del universo (constante de Hubble) usando estrellas cefeidas y supernovas.",
        kids: "Ayudó a saber qué tan rápido se está estirando el universo, como un globo que se infla.",
      },
      {
        icon: "🌌",
        title: "Campos profundos",
        science: "Sus «campos profundos» revelaron miles de galaxias en zonas del cielo que parecían vacías.",
        kids: "Miró un pedacito de cielo oscuro y encontró ¡miles de galaxias escondidas!",
      },
      {
        icon: "⚫",
        title: "Agujeros negros y energía oscura",
        science: "Confirmó que casi todas las grandes galaxias tienen un agujero negro supermasivo y aportó datos clave sobre la expansión acelerada (energía oscura).",
        kids: "Descubrió que en el centro de casi todas las galaxias hay un agujero negro gigante.",
      },
      {
        icon: "🪐",
        title: "Atmósferas de otros mundos",
        science: "En 2001 detectó por primera vez la atmósfera de un planeta fuera del sistema solar (HD 209458 b).",
        kids: "Fue el primero en «oler» el aire de un planeta que gira alrededor de otra estrella.",
      },
    ],
    links: [{ label: "Hubble en NASA", url: "https://science.nasa.gov/mission/hubble/" }],
  },
  {
    id: "webb",
    name: "Telescopio Espacial James Webb",
    shortName: "James Webb",
    nickname: "El ojo infrarrojo",
    accent: "#f2c14e",
    agencies: "NASA · ESA · CSA",
    status: { label: "En operación", tone: "active", detail: "Observaciones científicas desde julio de 2022." },
    launch: { date: "2021-12-25", vehicle: "Cohete Ariane 5", site: "Puerto espacial de Kourou, Guayana Francesa" },
    location: {
      label: "Punto de Lagrange L2 (Sol–Tierra)",
      detail: "A unos 1,5 millones de km de la Tierra, en dirección opuesta al Sol; allí la Tierra no le tapa el cielo y puede mantenerse muy frío.",
      kids: "Vive muy lejos: unas cuatro veces más lejos que la Luna.",
    },
    image: {
      src: commonsImage("JWST_spacecraft_model_3.png"),
      alt: "El telescopio James Webb con su espejo dorado de hexágonos sobre un gran parasol plateado",
      credit: "Imagen: NASA · Dominio público",
      isIllustration: true,
    },
    specs: [
      { label: "Espejo principal", value: "6,5 m · 18 hexágonos de berilio con oro" },
      { label: "Tipo de luz", value: "Infrarrojo (0,6 a 28 micras)" },
      { label: "Parasol", value: "5 capas · tamaño de una cancha de tenis" },
      { label: "Temperatura de trabajo", value: "≈ −233 °C (MIRI aún más frío)" },
    ],
    instruments: [
      { name: "NIRCam", description: "Cámara principal de infrarrojo cercano." },
      { name: "NIRSpec", description: "Espectrógrafo que puede analizar cientos de objetos a la vez." },
      { name: "MIRI", description: "Cámara y espectrógrafo de infrarrojo medio, enfriado a unos −266 °C." },
      { name: "NIRISS / FGS", description: "Instrumento para exoplanetas y sensor de guiado fino." },
    ],
    science: {
      summary:
        "Webb es el telescopio espacial más grande y potente hasta hoy. Observa en infrarrojo, la luz que emiten los objetos fríos y la luz de las galaxias más lejanas, estirada por la expansión del universo.",
      paragraphs: [
        "Su espejo de 6,5 m viajó plegado y se desplegó en el espacio. Un parasol de cinco capas bloquea el calor del Sol, la Tierra y la Luna para que los detectores infrarrojos no queden «cegados» por su propio calor.",
        "El infrarrojo atraviesa el polvo cósmico, así que Webb puede ver estrellas naciendo dentro de nubes de gas y analizar la química de atmósferas de exoplanetas mediante espectroscopía.",
      ],
    },
    kids: {
      summary:
        "Webb ve el calorcito de las cosas, como los lentes especiales que ven en la oscuridad. ¡Así puede mirar a través del polvo del espacio!",
      comparison: "Su espejo dorado está hecho de 18 piezas, como un panal de abejas.",
      funFacts: [
        "Tiene una sombrilla del tamaño de una cancha de tenis para no calentarse.",
        "Viajó al espacio doblado, como un origami, y se abrió solito allá arriba.",
        "Mira luz tan antigua que es como ver fotos de cuando el universo era un bebé.",
      ],
    },
    benefits: [
      {
        icon: "👶",
        title: "Las primeras galaxias",
        science: "Detectó galaxias de cuando el universo tenía apenas unos cientos de millones de años, más brillantes y maduras de lo esperado.",
        kids: "Encontró galaxias bebé de cuando el universo era muy, muy joven.",
      },
      {
        icon: "🧪",
        title: "Química de exoplanetas",
        science: "Identificó dióxido de carbono, vapor de agua y otras moléculas en atmósferas de exoplanetas (por ejemplo, WASP-39 b en 2022).",
        kids: "Puede descubrir de qué está hecho el aire de planetas lejanos.",
      },
      {
        icon: "⭐",
        title: "Cunas de estrellas",
        science: "Atraviesa el polvo de nebulosas como los Pilares de la Creación para estudiar cómo nacen estrellas y sistemas planetarios.",
        kids: "Ve estrellas recién nacidas escondidas dentro de nubes de polvo.",
      },
      {
        icon: "🪐",
        title: "Nuestro sistema solar",
        science: "Estudia anillos, lunas heladas, asteroides y cometas con un detalle infrarrojo inédito.",
        kids: "También saca fotos increíbles de Júpiter, Saturno y sus anillos.",
      },
    ],
    links: [
      { label: "Webb en NASA", url: "https://science.nasa.gov/mission/webb/" },
      { label: "Webb en ESA", url: "https://esawebb.org/" },
    ],
  },
  {
    id: "roman",
    name: "Telescopio Espacial Nancy Grace Roman",
    shortName: "Nancy Grace Roman",
    nickname: "El gran angular",
    accent: "#b89cff",
    agencies: "NASA (con aportes de ESA, JAXA, CNES y DLR)",
    status: {
      label: "Recién lanzado",
      tone: "new",
      detail: "Primeras imágenes publicadas el 7 de diciembre de 2026; las observaciones científicas regulares están previstas para inicios de 2027.",
    },
    launch: { date: "2026-08-30", vehicle: "Cohete SpaceX Falcon Heavy", site: "Complejo 39A, Centro Espacial Kennedy, Florida" },
    firstImages: {
      date: "2026-12-07",
      description: "Entre ellas, el complejo de la Nebulosa de Carina, la Nebulosa de Orión y un mosaico gigante del centro de la Vía Láctea con más de 10.000 millones de píxeles.",
    },
    location: {
      label: "Punto de Lagrange L2 (Sol–Tierra)",
      detail: "A unos 1,5 millones de km de la Tierra, en la misma región que Webb.",
      kids: "Vive lejísimos, en el mismo barrio del espacio que Webb.",
    },
    image: {
      src: commonsImage("Nancy_Grace_Roman_Space_Telescope_Illustrations_(Roman_Space_Telescope_Animation1_Still)_(flatter_cropped).jpg"),
      alt: "Ilustración del telescopio Roman con su tubo cilíndrico y paneles solares sobre un fondo de estrellas",
      credit: "Ilustración: NASA / Goddard · Dominio público",
      isIllustration: true,
    },
    specs: [
      { label: "Espejo principal", value: "2,4 m (igual que Hubble)" },
      { label: "Tipo de luz", value: "Visible e infrarrojo cercano" },
      { label: "Campo de visión", value: "Al menos 100 veces mayor que el de Hubble" },
      { label: "Cámara", value: "300 megapíxeles · 18 detectores" },
    ],
    instruments: [
      { name: "WFI", description: "Instrumento de campo amplio: la cámara que fotografía enormes regiones del cielo de una vez." },
      { name: "Coronógrafo", description: "Demostración tecnológica que tapa la luz de una estrella para ver planetas gigantes a su alrededor." },
    ],
    science: {
      summary:
        "Roman tiene un espejo del mismo tamaño que Hubble, pero una cámara de campo amplio que cubre de una sola vez un área de cielo al menos 100 veces mayor. Está pensado para hacer grandes censos del universo.",
      paragraphs: [
        "Debe su nombre a Nancy Grace Roman, la primera astrónoma jefe de NASA, conocida como «la madre del Hubble».",
        "Se lanzó el 30 de agosto de 2026 y publicó sus primeras imágenes el 7 de diciembre de 2026. Sus sondeos principales cartografiarán cientos de millones de galaxias y vigilarán el centro de la Vía Láctea en busca de planetas.",
      ],
    },
    kids: {
      summary:
        "Roman tiene una cámara súper panorámica. Si Hubble mira el cielo por el ojo de una cerradura, ¡Roman abre la puerta entera!",
      comparison: "Su espejo es igual de grande que el de Hubble, pero ve un pedazo de cielo muchísimo más grande.",
      funFacts: [
        "Se llama así por Nancy Grace Roman, una científica a la que llamaban «la mamá del Hubble».",
        "Salió al espacio el 30 de agosto de 2026 y en diciembre mandó sus primeras fotos.",
        "Busca planetas usando la gravedad como si fuera una lupa.",
      ],
    },
    benefits: [
      {
        icon: "🌑",
        title: "El misterio de la energía oscura",
        science: "Medirá la forma y distancia de cientos de millones de galaxias y miles de supernovas para entender por qué la expansión del universo se acelera.",
        kids: "Ayudará a resolver un misterio: qué empuja al universo a crecer cada vez más rápido.",
      },
      {
        icon: "🔍",
        title: "Censo de exoplanetas",
        science: "Con microlentes gravitacionales hacia el centro galáctico podría descubrir miles de exoplanetas, incluidos mundos fríos y planetas errantes sin estrella.",
        kids: "Va a contar planetas lejanos, ¡incluso algunos que viajan solitos sin estrella!",
      },
      {
        icon: "🕶️",
        title: "Ver planetas junto a su estrella",
        science: "Su coronógrafo probará técnicas para fotografiar directamente planetas gigantes, preparando futuras misiones que busquen otras Tierras.",
        kids: "Tiene unas «gafas de sol» que tapan la luz de una estrella para ver los planetas que la rodean.",
      },
      {
        icon: "🗺️",
        title: "Mapas gigantes del cielo",
        science: "Sus imágenes panorámicas permitirán estudiar la estructura de la Vía Láctea y de galaxias cercanas estrella por estrella.",
        kids: "Hará mapas enormes del cielo, con muchísimas estrellas en cada foto.",
      },
    ],
    links: [
      { label: "Roman en NASA", url: "https://science.nasa.gov/mission/roman-space-telescope/" },
      { label: "Primeras imágenes (STScI)", url: "https://www.stsci.edu/roman/news-and-events/roman-first-images" },
    ],
  },
];

/** Filas de la comparación rápida entre telescopios. */
export const comparisonRows = [
  { id: "mirror", label: "Espejo", values: { hubble: "2,4 m", webb: "6,5 m", roman: "2,4 m" } },
  { id: "light", label: "Luz que observa", values: { hubble: "UV, visible, IR cercano", webb: "Infrarrojo", roman: "Visible e IR cercano" } },
  { id: "place", label: "Dónde está", values: { hubble: "Órbita terrestre (~515 km)", webb: "L2 (~1,5 M km)", roman: "L2 (~1,5 M km)" } },
  { id: "superpower", label: "Superpoder", kidsLabel: "Su superpoder", values: { hubble: "Nitidez y ultravioleta", webb: "Ver el calor y lo más lejano", roman: "Fotos panorámicas gigantes" } },
];
