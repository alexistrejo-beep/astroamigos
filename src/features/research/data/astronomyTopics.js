/**
 * Base de conocimiento curada de AstroAmigos.
 * - keywords: frases en minúsculas y sin tildes (se comparan con normalizeText).
 * - wikipediaTitle: artículo exacto de es.wikipedia.org que complementa la respuesta.
 * - relatedSources: ids de data/referenceSources.js para seguir investigando.
 */

export const astronomyTopics = [
  {
    id: "agujeros-negros",
    title: "Agujeros negros",
    question: "¿Qué son los agujeros negros?",
    keywords: ["agujero negro", "agujeros negros", "horizonte de sucesos", "sagitario a", "singularidad"],
    summary:
      "Un agujero negro es una región del espacio donde la gravedad es tan intensa que nada, ni siquiera la luz, puede escapar una vez que cruza su límite, llamado horizonte de sucesos.",
    facts: [
      "Los agujeros negros estelares se forman cuando una estrella muy masiva colapsa al final de su vida.",
      "En el centro de la Vía Láctea hay uno supermasivo, Sagitario A*, de unos 4 millones de masas solares.",
      "El Event Horizon Telescope obtuvo la primera imagen de uno (M87*) en 2019 y la de Sagitario A* en 2022.",
    ],
    wikipediaTitle: "Agujero negro",
    relatedSources: ["nasa-ciencia", "wikipedia-astronomia"],
  },
  {
    id: "vida-otros-planetas",
    title: "Vida en otros planetas",
    question: "¿Hay vida en otros planetas?",
    keywords: ["vida en otros planetas", "vida extraterrestre", "extraterrestres", "aliens", "alienigenas", "astrobiologia", "vida fuera de la tierra", "hay vida"],
    summary:
      "Hasta hoy no se ha confirmado vida fuera de la Tierra. La astrobiología la busca en lugares del sistema solar con agua y en planetas que orbitan otras estrellas.",
    facts: [
      "Marte, Europa (luna de Júpiter) y Encélado (luna de Saturno) son candidatos por tener o haber tenido agua líquida.",
      "Se han confirmado más de 6.000 exoplanetas; algunos están en la «zona habitable» de su estrella.",
      "Telescopios como el James Webb analizan atmósferas de exoplanetas en busca de posibles biofirmas.",
    ],
    wikipediaTitle: "Vida extraterrestre",
    relatedSources: ["nasa-ciencia", "nasa-eyes"],
  },
  {
    id: "cuantas-galaxias",
    title: "¿Cuántas galaxias hay?",
    question: "¿Cuántas galaxias hay?",
    keywords: ["cuantas galaxias", "numero de galaxias", "cantidad de galaxias", "galaxias hay", "galaxia", "galaxias"],
    summary:
      "Nadie las ha contado una a una: se estiman extrapolando imágenes profundas como las de Hubble y James Webb. Las estimaciones para el universo observable van desde unos cientos de miles de millones hasta cerca de dos billones de galaxias.",
    facts: [
      "La cifra cambia según cuántas galaxias pequeñas y débiles se incluyan en el cálculo.",
      "Nuestra galaxia, la Vía Láctea, forma parte del Grupo Local, con más de 80 galaxias conocidas.",
      "Las galaxias se clasifican por su forma: espirales, elípticas e irregulares.",
    ],
    wikipediaTitle: "Galaxia",
    relatedSources: ["hubble-messier", "wikipedia-astronomia"],
  },
  {
    id: "nombres-galaxias",
    title: "Nombres de galaxias",
    question: "¿Cómo se llaman las galaxias?",
    keywords: ["nombres de galaxias", "como se llaman las galaxias", "nombre de las galaxias", "andromeda", "nubes de magallanes", "grupo local", "galaxia del triangulo"],
    summary:
      "La mayoría de las galaxias solo tienen un código de catálogo (como M31 o NGC 4594), pero las más conocidas tienen nombres propios.",
    facts: [
      "Vía Láctea: nuestra galaxia espiral barrada.",
      "Andrómeda (M31): la gran galaxia más cercana, a unos 2,5 millones de años luz; visible a simple vista en cielos oscuros.",
      "Gran y Pequeña Nube de Magallanes: galaxias satélite visibles desde el hemisferio sur.",
      "Triángulo (M33), Sombrero (M104), Remolino (M51), Molinete (M101) y Cigarro (M82).",
    ],
    wikipediaTitle: "Grupo Local",
    relatedSources: ["hubble-messier", "simbad"],
  },
  {
    id: "que-miro-en-el-cielo",
    title: "¿Qué estoy mirando en el cielo?",
    question: "¿Qué estoy mirando en el cielo?",
    keywords: ["que estoy mirando", "que es esa luz", "punto brillante", "luz en el cielo", "que veo en el cielo", "estrella brillante", "identificar", "estrella que se mueve", "satelite"],
    summary:
      "Depende de su brillo, su color y cómo se mueve. Lo más brillante de la noche, después de la Luna, suele ser un planeta: Venus o Júpiter.",
    facts: [
      "Si no titila y brilla mucho cerca del atardecer o el amanecer, probablemente es Venus.",
      "Un punto que cruza el cielo en pocos minutos sin parpadear suele ser un satélite o la Estación Espacial.",
      "Si tiene luces de colores que parpadean, es un avión.",
      "Para confirmarlo, usa un mapa celeste como Stellarium Web con tu ubicación y hora, o la guía interactiva de esta página.",
    ],
    wikipediaTitle: "Astronomía amateur",
    relatedSources: ["stellarium-web", "nasa-skywatching", "nasa-whats-up"],
  },
  {
    id: "via-lactea",
    title: "La Vía Láctea",
    question: "¿Qué es la Vía Láctea?",
    keywords: ["via lactea", "nuestra galaxia"],
    summary:
      "La Vía Láctea es la galaxia espiral barrada donde está el sistema solar. Mide más de 100.000 años luz de diámetro y contiene entre 100.000 y 400.000 millones de estrellas.",
    facts: [
      "El Sol está a unos 26.000 años luz del centro galáctico.",
      "La franja lechosa que se ve en cielos oscuros es el disco de la galaxia visto desde dentro.",
    ],
    wikipediaTitle: "Vía Láctea",
    relatedSources: ["nasa-ciencia", "stellarium-web"],
  },
  {
    id: "sistema-solar",
    title: "Planetas del sistema solar",
    question: "¿Cuántos planetas hay en el sistema solar?",
    keywords: ["sistema solar", "planetas", "planeta", "pluton", "mercurio", "venus", "marte", "jupiter", "saturno", "urano", "neptuno"],
    summary:
      "El sistema solar tiene ocho planetas: Mercurio, Venus, la Tierra y Marte (rocosos), y Júpiter, Saturno, Urano y Neptuno (gigantes).",
    facts: [
      "Desde 2006 Plutón se clasifica como planeta enano.",
      "Júpiter es el más grande; su masa supera a la de todos los demás planetas juntos.",
      "Mercurio, Venus, Marte, Júpiter y Saturno pueden verse a simple vista.",
    ],
    wikipediaTitle: "Sistema solar",
    relatedSources: ["nasa-eyes", "jpl-horizons"],
  },
  {
    id: "luna",
    title: "La Luna",
    question: "¿Por qué cambia la Luna?",
    keywords: ["luna", "fases lunares", "fase lunar", "luna llena", "luna nueva", "cuarto creciente", "cuarto menguante"],
    summary:
      "La Luna no cambia de forma: vemos distinta parte de su cara iluminada por el Sol según su posición alrededor de la Tierra. Un ciclo completo de fases dura unos 29,5 días.",
    facts: [
      "Está a una distancia media de unos 384.400 km.",
      "Siempre nos muestra la misma cara por el acoplamiento de marea.",
      "Puedes ver su fase de hoy en la sección Calendario Lunar de AstroAmigos.",
    ],
    wikipediaTitle: "Luna",
    relatedSources: ["timeanddate-astronomy", "nasa-whats-up"],
  },
  {
    id: "sol",
    title: "El Sol",
    question: "¿Qué es el Sol?",
    keywords: ["sol", "estrella mas cercana", "manchas solares"],
    summary:
      "El Sol es una estrella de tipo G de unos 4.600 millones de años. Produce energía fusionando hidrógeno en helio en su núcleo.",
    facts: [
      "Su luz tarda unos 8 minutos y 20 segundos en llegar a la Tierra.",
      "Nunca lo mires directamente ni con binoculares o telescopio sin un filtro solar certificado.",
    ],
    wikipediaTitle: "Sol",
    relatedSources: ["nasa-ciencia", "esa-espana"],
  },
  {
    id: "estrellas",
    title: "Estrellas",
    question: "¿Qué es una estrella?",
    keywords: ["estrella", "estrellas", "sirio", "por que brillan", "titilan"],
    summary:
      "Una estrella es una esfera de gas caliente que brilla por fusión nuclear. Su color indica su temperatura: las azuladas son más calientes que las rojizas.",
    facts: [
      "La estrella más brillante del cielo nocturno es Sirio, en la constelación del Can Mayor.",
      "Titilan porque su luz atraviesa capas turbulentas de la atmósfera terrestre.",
    ],
    wikipediaTitle: "Estrella",
    relatedSources: ["stellarium-web", "simbad"],
  },
  {
    id: "constelaciones",
    title: "Constelaciones",
    question: "¿Cuántas constelaciones hay?",
    keywords: ["constelacion", "constelaciones", "orion", "osa mayor", "cruz del sur", "zodiaco"],
    summary:
      "La Unión Astronómica Internacional reconoce 88 constelaciones oficiales, que dividen todo el cielo en regiones con límites definidos.",
    facts: [
      "Las estrellas de una constelación suelen estar a distancias muy distintas de nosotros.",
      "Orión es visible desde casi todo el planeta y es fácil de reconocer por su «cinturón» de tres estrellas.",
    ],
    wikipediaTitle: "Constelación",
    relatedSources: ["stellarium-web", "wikipedia-astronomia"],
  },
  {
    id: "meteoros",
    title: "Estrellas fugaces",
    question: "¿Qué es una estrella fugaz?",
    keywords: ["estrella fugaz", "estrellas fugaces", "meteoro", "meteoros", "lluvia de meteoros", "perseidas", "geminidas", "meteorito"],
    summary:
      "Una «estrella fugaz» es un meteoro: un pequeño fragmento de roca o polvo que se quema al entrar a gran velocidad en la atmósfera.",
    facts: [
      "Las lluvias de meteoros ocurren cuando la Tierra cruza los restos que dejó un cometa o asteroide.",
      "Algunas de las más conocidas son las Cuadrántidas (enero), Perseidas (agosto) y Gemínidas (diciembre).",
      "Si un fragmento llega al suelo se llama meteorito.",
    ],
    wikipediaTitle: "Lluvia de meteoros",
    relatedSources: ["nasa-skywatching", "timeanddate-astronomy"],
  },
  {
    id: "eclipses",
    title: "Eclipses",
    question: "¿Cómo se produce un eclipse?",
    keywords: ["eclipse", "eclipses", "eclipse solar", "eclipse lunar"],
    summary:
      "En un eclipse solar la Luna se interpone entre el Sol y la Tierra; en uno lunar, la Tierra proyecta su sombra sobre la Luna.",
    facts: [
      "Los eclipses lunares se pueden mirar sin protección; los solares exigen filtros certificados.",
      "No hay eclipse cada mes porque la órbita lunar está inclinada unos 5° respecto a la de la Tierra.",
    ],
    wikipediaTitle: "Eclipse",
    relatedSources: ["timeanddate-astronomy", "nasa-skywatching"],
  },
  {
    id: "cometas",
    title: "Cometas",
    question: "¿Qué es un cometa?",
    keywords: ["cometa", "cometas", "halley"],
    summary:
      "Un cometa es un cuerpo de hielo, polvo y roca. Al acercarse al Sol se calienta y desarrolla una cabellera y colas que apuntan en sentido contrario al Sol.",
    facts: [
      "El cometa Halley vuelve aproximadamente cada 76 años; su próximo paso cercano será en 2061.",
    ],
    wikipediaTitle: "Cometa",
    relatedSources: ["jpl-horizons", "nasa-apod"],
  },
  {
    id: "nebulosas",
    title: "Nebulosas",
    question: "¿Qué es una nebulosa?",
    keywords: ["nebulosa", "nebulosas", "nebulosa de orion"],
    summary:
      "Una nebulosa es una nube de gas y polvo en el espacio. Algunas son cunas donde nacen estrellas y otras son restos de estrellas que murieron.",
    facts: [
      "La Nebulosa de Orión (M42) se ve a simple vista bajo el «cinturón» de Orión.",
    ],
    wikipediaTitle: "Nebulosa",
    relatedSources: ["hubble-messier", "nasa-apod"],
  },
  {
    id: "big-bang",
    title: "El origen del universo",
    question: "¿Cómo empezó el universo?",
    keywords: ["big bang", "origen del universo", "edad del universo", "universo", "como empezo"],
    summary:
      "Según la teoría del Big Bang, el universo se expandió desde un estado muy caliente y denso hace unos 13.800 millones de años, y sigue expandiéndose.",
    facts: [
      "La radiación de fondo de microondas es un «eco» de esa etapa temprana.",
    ],
    wikipediaTitle: "Big Bang",
    relatedSources: ["nasa-ciencia", "esa-espana"],
  },
];

/** Temas que se muestran como sugerencia cuando no hay coincidencia. */
export const FEATURED_TOPIC_IDS = [
  "agujeros-negros",
  "vida-otros-planetas",
  "cuantas-galaxias",
  "nombres-galaxias",
  "que-miro-en-el-cielo",
];
