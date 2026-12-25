// Cómo se ve la Luna en cada fase: textos de observación y explicación para niños.
// Funciona para cualquier día (se calcula a partir del ángulo de fase y la iluminación).

/** Las 8 fases con su imagen representativa (iluminación y sentido) para la tira de fases. */
export const PHASE_STAGES = [
  { id: "nueva", name: "Luna nueva", illumination: 0.02, waxing: true },
  { id: "creciente", name: "Creciente", illumination: 0.25, waxing: true },
  { id: "cuarto-creciente", name: "Cuarto creciente", illumination: 0.5, waxing: true },
  { id: "gibosa-creciente", name: "Gibosa creciente", illumination: 0.8, waxing: true },
  { id: "llena", name: "Luna llena", illumination: 1, waxing: true },
  { id: "gibosa-menguante", name: "Gibosa menguante", illumination: 0.8, waxing: false },
  { id: "cuarto-menguante", name: "Cuarto menguante", illumination: 0.5, waxing: false },
  { id: "menguante", name: "Menguante", illumination: 0.25, waxing: false },
];

/** Índice 0–7 de la fase según el ángulo (0 nueva · 180 llena). */
export function phaseStageIndex(angle = 0) {
  const a = ((angle % 360) + 360) % 360;
  if (a < 10 || a >= 350) return 0;
  if (a < 80) return 1;
  if (a < 100) return 2;
  if (a < 170) return 3;
  if (a < 190) return 4;
  if (a < 260) return 5;
  if (a < 280) return 6;
  return 7;
}

const SUPERMOON_KM = 362000;
export const isSupermoonDistance = (km) => Number.isFinite(km) && km <= SUPERMOON_KM;

/**
 * Descripción de cómo se ve la Luna.
 * hemisphere: "south" | "north" (cambia de qué lado se ve la luz).
 */
export function describeMoonLook({ phaseAngle = 0, illumination = 0, hemisphere = "south" }) {
  const stage = phaseStageIndex(phaseAngle);
  const pct = Math.round(illumination * 100);
  const south = hemisphere === "south";
  const waxing = phaseAngle < 180;
  // Desde el sur la creciente se ilumina por la izquierda; desde el norte, por la derecha.
  const litSide = waxing === south ? "izquierdo" : "derecho";
  const darkSide = litSide === "izquierdo" ? "derecho" : "izquierdo";

  const base = {
    stage,
    stageName: PHASE_STAGES[stage].name,
    litSide,
  };

  switch (stage) {
    case 0:
      return {
        ...base,
        apariencia: "No se ve: la cara iluminada mira hacia el Sol y la Luna sale y se pone junto con él.",
        brillo: "Brillo lunar nulo. Es la noche más oscura del ciclo.",
        simpleVista: "Nada que ver de la Luna; aprovechá la Vía Láctea y las constelaciones.",
        binoculares: "Ideales para recorrer cúmulos y nubes de estrellas de la Vía Láctea.",
        telescopio: "Momento perfecto para galaxias, nebulosas y cúmulos globulares.",
        estrellasDebiles: "Sin interferencia lunar: se ven las estrellas más débiles que permita tu cielo.",
        kids: {
          title: "¡La Luna se escondió!",
          text: "La Luna sigue ahí, pero nos muestra su lado oscuro, como cuando ponés la espalda al sol y tu cara queda en sombra.",
          fun: "Hoy las estrellas ganan: es la mejor noche para contarlas.",
        },
      };
    case 1:
      return {
        ...base,
        apariencia: `Un gajo fino de luz en el borde ${litSide}, al atardecer hacia el oeste. A veces se ve el resto del disco con un gris suave (luz cenicienta).`,
        brillo: `Brillo bajo (~${pct} %). Se pone temprano y deja la noche oscura.`,
        simpleVista: "La luz cenicienta: el reflejo de la Tierra iluminando la parte oscura.",
        binoculares: "Cráteres del borde iluminado y la luz cenicienta con mucho detalle.",
        telescopio: "Relieve marcado sobre el terminador: sombras largas de cráteres y montañas.",
        estrellasDebiles: "Casi no molesta: después de que se pone, el cielo profundo queda libre.",
        kids: {
          title: "Una sonrisa en el cielo",
          text: "Vemos sólo una rebanadita de la Luna iluminada por el Sol, como una uña o una banana brillante.",
          fun: "Mirá bien: la parte oscura brilla un poquito gracias a la luz que la Tierra le devuelve.",
        },
      };
    case 2:
      return {
        ...base,
        apariencia: `Media Luna: la mitad ${litSide} iluminada y una línea recta separando luz y sombra.`,
        brillo: `Brillo medio (~${pct} %). Visible desde la tarde hasta cerca de medianoche.`,
        simpleVista: "Se distinguen los mares oscuros en la mitad iluminada.",
        binoculares: "El terminador muestra cráteres con sombras muy marcadas.",
        telescopio: "La mejor fase para relieve: montañas, cráteres y valles a lo largo del terminador.",
        estrellasDebiles: "Molestia moderada; los objetos débiles mejoran a medida que la Luna baja.",
        kids: {
          title: "¡Media Luna!",
          text: "La Luna dio un cuarto de vuelta alrededor de la Tierra y por eso vemos la mitad iluminada.",
          fun: "En la línea entre la luz y la sombra los cráteres parecen dibujados con lápiz.",
        },
      };
    case 3:
      return {
        ...base,
        apariencia: `Casi redonda: el lado ${litSide} brilla completo y queda una sombra fina en el borde ${darkSide}. Sale por la tarde por el este y está alta al anochecer.`,
        brillo: `Muy brillante (~${pct} %). Ilumina el paisaje y proyecta sombras suaves.`,
        simpleVista: "Mares lunares bien definidos (la “cara” de la Luna) y un borde de sombra que se angosta noche a noche.",
        binoculares: "Cráteres brillantes como Tycho y Copérnico con sus rayos, y el relieve en el borde de sombra.",
        telescopio: "Concentrate en el terminador: ahí las sombras todavía revelan cráteres y montañas. Un filtro lunar ayuda con el encandilamiento.",
        estrellasDebiles: "Alta interferencia: el cielo se aclara y se pierden galaxias y nebulosas débiles. Mejor elegí planetas, estrellas dobles y cúmulos brillantes.",
        kids: {
          title: "¡Casi llena, como una pelota inflándose!",
          text: "La Luna ya está casi del otro lado de la Tierra respecto del Sol, así que vemos casi toda su cara iluminada. Le falta una tajadita para estar completa.",
          fun: "Esta noche la Luna es como una linterna gigante: las estrellas chiquitas se esconden por tanta luz.",
        },
      };
    case 4:
      return {
        ...base,
        apariencia: "Disco completo e iluminado de frente. Sale al atardecer por el este y se pone al amanecer.",
        brillo: `Máximo brillo (~${pct} %). Es la noche más luminosa del ciclo.`,
        simpleVista: "Los mares oscuros dibujan la “cara” y el conejo de la Luna.",
        binoculares: "Sistemas de rayos brillantes que salen de cráteres jóvenes.",
        telescopio: "Poco relieve (la luz llega de frente); usá filtro lunar y buscá rayos y albedo.",
        estrellasDebiles: "Interferencia máxima: sólo se distinguen las estrellas brillantes y los planetas.",
        kids: {
          title: "¡Luna llena!",
          text: "La Tierra quedó entre el Sol y la Luna, y la vemos toda iluminada, redonda como un plato.",
          fun: "Buscá las manchas oscuras: hay quien ve un conejo y hay quien ve una cara.",
        },
      };
    case 5:
      return {
        ...base,
        apariencia: `Redonda pero achatada del lado ${darkSide}. Sale cada vez más tarde, ya entrada la noche.`,
        brillo: `Muy brillante (~${pct} %), pero las primeras horas de la noche quedan oscuras.`,
        simpleVista: "Mares bien visibles; la sombra avanza desde un borde.",
        binoculares: "Nuevo terminador con relieve del otro lado del disco.",
        telescopio: "Cráteres del lado opuesto al de la creciente, con sombras de madrugada.",
        estrellasDebiles: "Observá cielo profundo antes de que salga la Luna.",
        kids: {
          title: "La Luna empieza a achicarse",
          text: "Después de la Luna llena, cada noche vemos un poquito menos de su parte iluminada.",
          fun: "Si te quedás despierto hasta tarde, la vas a ver salir naranja por el horizonte.",
        },
      };
    case 6:
      return {
        ...base,
        apariencia: `Media Luna con la mitad ${litSide} iluminada; se ve de madrugada y por la mañana.`,
        brillo: `Brillo medio (~${pct} %). Sale cerca de medianoche.`,
        simpleVista: "Visible de día por la mañana, en el cielo del oeste.",
        binoculares: "Cráteres y montañas en el terminador de madrugada.",
        telescopio: "Excelente relieve del lado oeste lunar.",
        estrellasDebiles: "La primera mitad de la noche está libre de Luna: buen momento para cielo profundo.",
        kids: {
          title: "Media Luna mañanera",
          text: "Otra vez vemos la mitad iluminada, pero ahora del otro lado. ¡La Luna sigue su vuelta!",
          fun: "A la mañana podés encontrarla en el cielo celeste, mientras vas a la escuela.",
        },
      };
    default:
      return {
        ...base,
        apariencia: `Un gajo fino en el borde ${litSide}, antes del amanecer hacia el este.`,
        brillo: `Brillo bajo (~${pct} %). Sale poco antes que el Sol.`,
        simpleVista: "Luz cenicienta en la parte oscura poco antes del alba.",
        binoculares: "El fino arco con sus cráteres en el borde.",
        telescopio: "Relieve rasante en el terminador, con el cielo aclarando.",
        estrellasDebiles: "Casi toda la noche oscura: gran momento para objetos débiles.",
        kids: {
          title: "La Luna se va a dormir",
          text: "Queda una rebanadita brillante: en pocos días la Luna va a estar nueva otra vez.",
          fun: "Es una Luna madrugadora: sale justo antes que el Sol.",
        },
      };
  }
}
