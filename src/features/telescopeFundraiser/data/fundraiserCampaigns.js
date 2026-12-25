/**
 * Colectas de telescopios para escuelas y para niños y niñas.
 *
 * IMPORTANTE: AstroAmigos NO procesa pagos. El seguimiento usa aportes reales ya
 * recibidos por quien organiza (por fuera de la app) y anotados aquí.
 */

export const CAMPAIGN_TYPES = Object.freeze({ SCHOOL: "school", CHILD: "child" });

export const CAMPAIGN_TYPE_OPTIONS = [
  { id: CAMPAIGN_TYPES.SCHOOL, icon: "🏫", label: "Escuela", plural: "Escuelas" },
  { id: CAMPAIGN_TYPES.CHILD, icon: "🧒", label: "Niño o niña", plural: "Niños y niñas" },
];

export const DONATION_KINDS = Object.freeze({ REGISTERED: "registered" });

/** Modelos de referencia (sin marcas). `art` elige la ilustración que se va revelando. */
export const TELESCOPE_MODELS = [
  {
    id: "refractor-70",
    name: "Refractor 70 mm con trípode",
    art: "refractor",
    level: "Para empezar",
    uses: "Luna, planetas brillantes y paisajes. Liviano y fácil de armar.",
    kids: "Un telescopio con forma de tubo largo para ver los cráteres de la Luna.",
  },
  {
    id: "refractor-90",
    name: "Refractor 90 mm con montura ecuatorial",
    art: "refractor",
    level: "Intermedio",
    uses: "Más detalle en planetas y estrellas dobles; la montura sigue el movimiento del cielo.",
    kids: "Un telescopio que puede «seguir» a las estrellas mientras se mueven.",
  },
  {
    id: "dobson-114",
    name: "Reflector Dobson 114 mm (de mesa)",
    art: "dobson",
    level: "Para empezar",
    uses: "Luna, planetas, cúmulos brillantes. Muy estable y sencillo de usar.",
    kids: "Un telescopio con espejo que se apoya en una mesa. ¡Se apunta con la mano!",
  },
  {
    id: "dobson-150",
    name: "Reflector Dobson 150 mm",
    art: "dobson",
    level: "Intermedio",
    uses: "Nebulosas, cúmulos y galaxias brillantes desde cielos oscuros.",
    kids: "Un telescopio grande con un espejo que junta mucha luz para ver nubes de estrellas.",
  },
  {
    id: "dobson-200",
    name: "Reflector Dobson 200 mm (uso escolar)",
    art: "dobson",
    level: "Avanzado / grupal",
    uses: "Observaciones grupales: anillos de Saturno, bandas de Júpiter y objetos de cielo profundo.",
    kids: "¡Un telescopio enorme para que toda la clase mire las maravillas del cielo!",
  },
];

/** Monedas habilitadas y montos sugeridos para donar en cada una. */
export const CURRENCIES = [
  { code: "ARS", label: "Peso argentino", suggested: [5000, 10000, 25000, 50000] },
  { code: "USD", label: "Dólar estadounidense", suggested: [5, 10, 25, 50] },
  { code: "EUR", label: "Euro", suggested: [5, 10, 25, 50] },
  { code: "MXN", label: "Peso mexicano", suggested: [100, 250, 500, 1000] },
  { code: "CLP", label: "Peso chileno", suggested: [5000, 10000, 20000, 50000] },
  { code: "UYU", label: "Peso uruguayo", suggested: [200, 500, 1000, 2000] },
];

/** Etapas visuales de la imagen del telescopio según el porcentaje recaudado. */
export const REVEAL_STAGES = [
  { at: 0, label: "Boceto", kids: "Solo un dibujito", detail: "Apenas un boceto: la colecta recién empieza." },
  { at: 25, label: "Base y trípode", kids: "¡Ya tiene patas!", detail: "Ya se ve la base que sostendrá el telescopio." },
  { at: 50, label: "Tubo óptico", kids: "¡Apareció el tubo!", detail: "Mitad del camino: el tubo óptico toma forma." },
  { at: 75, label: "Ocular y buscador", kids: "¡Casi listo para mirar!", detail: "Faltan los últimos detalles: ocular y buscador." },
  { at: 100, label: "¡Listo para observar!", kids: "¡Listo para ver las estrellas!", detail: "¡Meta completada para comprar el telescopio!" },
];

export const TEXT_LIMITS = Object.freeze({
  title: 80,
  recipient: 80,
  city: 60,
  organizer: 80,
  description: 400,
  dream: 160,
  donorName: 40,
  message: 140,
});

export const AMOUNT_LIMITS = Object.freeze({ minGoal: 1, maxGoal: 100_000_000, maxDonation: 10_000_000 });

const daysAgo = (days) => new Date(Date.now() - days * 86_400_000).toISOString();

/**
 * Campañas de referencia (isExample: true) para mostrar cómo funciona el módulo.
 * No son colectas reales: la interfaz las identifica como «Referencia».
 */
export const exampleCampaigns = [
  {
    id: "ejemplo-escuela-rural",
    isExample: true,
    type: CAMPAIGN_TYPES.SCHOOL,
    title: "Un telescopio para la escuela rural",
    recipient: "Escuela rural de ejemplo",
    city: "Misiones, Argentina",
    organizer: "Cooperadora escolar (ejemplo)",
    description: "Queremos que los chicos y chicas de la escuela puedan mirar la Luna, Saturno y las Tres Marías en las noches de ciencia.",
    modelId: "dobson-150",
    goal: 600000,
    currency: "ARS",
    raised: 372000,
    donationsCount: 14,
    createdAt: daysAgo(21),
    recentDonations: [
      { id: "ej-d3", donorName: "Familia de 5.º grado", message: "¡Para que miren los anillos de Saturno!", amount: 25000, kind: DONATION_KINDS.REGISTERED, createdAt: daysAgo(1) },
      { id: "ej-d2", donorName: "Anónimo", message: "", amount: 50000, kind: DONATION_KINDS.REGISTERED, createdAt: daysAgo(4) },
      { id: "ej-d1", donorName: "Club de astronomía", message: "Cuenten con nosotros para la primera observación.", amount: 100000, kind: DONATION_KINDS.REGISTERED, createdAt: daysAgo(9) },
    ],
  },
  {
    id: "ejemplo-nina-luna",
    isExample: true,
    type: CAMPAIGN_TYPES.CHILD,
    title: "El primer telescopio de Sofi",
    recipient: "Sofi",
    age: 9,
    city: "Posadas, Misiones",
    organizer: "Su familia (ejemplo)",
    dream: "Quiere ver los cráteres de la Luna y encontrar a Júpiter con sus lunas.",
    description: "Sofi dibuja planetas todos los días y sueña con verlos de verdad.",
    modelId: "refractor-70",
    goal: 180000,
    currency: "ARS",
    raised: 45000,
    donationsCount: 3,
    createdAt: daysAgo(6),
    recentDonations: [
      { id: "ej-s2", donorName: "Abuela Marta", message: "¡A mirar la Luna juntas!", amount: 30000, kind: DONATION_KINDS.REGISTERED, createdAt: daysAgo(2) },
      { id: "ej-s1", donorName: "Anónimo", message: "", amount: 15000, kind: DONATION_KINDS.REGISTERED, createdAt: daysAgo(5) },
    ],
  },
  {
    id: "ejemplo-escuela-completa",
    isExample: true,
    type: CAMPAIGN_TYPES.SCHOOL,
    title: "Noches de ciencia en la secundaria",
    recipient: "Escuela secundaria de ejemplo",
    city: "Corrientes, Argentina",
    organizer: "Docentes de Física (ejemplo)",
    description: "Un telescopio grande para observaciones abiertas a toda la comunidad.",
    modelId: "dobson-200",
    goal: 1500,
    currency: "USD",
    raised: 1500,
    donationsCount: 31,
    createdAt: daysAgo(60),
    recentDonations: [
      { id: "ej-c1", donorName: "Ex alumnos 2015", message: "¡Lo logramos!", amount: 200, kind: DONATION_KINDS.REGISTERED, createdAt: daysAgo(3) },
    ],
  },
];
