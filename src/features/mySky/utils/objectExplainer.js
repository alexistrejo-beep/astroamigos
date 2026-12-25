// Identificación simple: hacia dónde mirar, a qué altura y qué es el objeto.
// kids = true devuelve textos sencillos y divertidos (sin mencionar edades).
import { compassName } from "./skyNowEngine";

/** Altura en palabras + puños (con el brazo estirado, un puño cerrado ≈ 10°). */
export function altitudeHint(alt, kids = false) {
  if (!Number.isFinite(alt)) return "altura desconocida";
  if (alt < 0) return kids ? "está escondido debajo del horizonte" : "bajo el horizonte (no visible ahora)";
  const fists = Math.max(1, Math.round(alt / 10));
  const fistText = `${fists} ${fists === 1 ? "puño" : "puños"} sobre el horizonte`;
  if (alt < 12) return kids ? `muy bajito, casi tocando el horizonte (${fistText})` : `muy bajo, junto al horizonte (≈${fistText})`;
  if (alt < 35) return kids ? `bajito (${fistText})` : `bajo (≈${fistText})`;
  if (alt < 60) return kids ? `a mitad de camino hacia arriba (${fistText})` : `a media altura (≈${fistText})`;
  if (alt < 80) return kids ? `bien alto (${fistText})` : `alto (≈${fistText})`;
  return kids ? "¡casi justo arriba de tu cabeza!" : "casi en el cenit, sobre tu cabeza";
}

const DSO_TEXT = {
  "Cúmulo abierto": ["un grupo de estrellas jóvenes nacidas de la misma nube", "una familia de estrellas hermanas que viajan juntas"],
  "Cúmulo globular": ["una esfera de cientos de miles de estrellas muy antiguas", "una pelota gigante hecha de muchísimas estrellas abuelas"],
  "Nebulosa": ["una nube de gas y polvo donde nacen o mueren estrellas", "una nube de colores donde nacen estrellas bebé"],
  "Nebulosa planetaria": ["la envoltura de gas que expulsó una estrella al final de su vida", "una burbuja de gas que soltó una estrella cuando se hizo viejita"],
  "Galaxia": ["otra galaxia, con miles de millones de estrellas, muy lejos de la Vía Láctea", "otra ciudad gigante de estrellas, lejísimos de la nuestra"],
  "Remanente de supernova": ["los restos de una estrella que explotó", "lo que quedó de una estrella que explotó como un fuego artificial gigante"],
};

function brightnessText(mag, kids) {
  if (!Number.isFinite(mag)) return "";
  if (mag < -1) return kids ? "¡Es de lo más brillante del cielo!" : "Muy brillante: se ve incluso desde la ciudad.";
  if (mag < 1.5) return kids ? "Brilla mucho, fácil de encontrar." : "Brillante: visible a simple vista aun con luces urbanas.";
  if (mag < 4) return kids ? "Se ve a simple vista si el cielo está oscuro." : "Visible a simple vista con cielo moderadamente oscuro.";
  if (mag < 6.5) return kids ? "Es tímido: mejor mirarlo con binoculares." : "En el límite del ojo desnudo: mejor con binoculares.";
  return kids ? "Muy débil: hace falta un telescopio." : "Débil: requiere binoculares grandes o telescopio.";
}

/**
 * @returns {{ where: string, what: string, tip: string }}
 */
export function explainObject(object, { kids = false } = {}) {
  if (!object) return null;
  const direction = compassName(object.az);
  const where = kids
    ? `Mirá hacia el ${direction} y subí la vista: ${altitudeHint(object.alt, true)}.`
    : `Mirá hacia el ${direction} (acimut ${Math.round(object.az)}°), ${altitudeHint(object.alt)}.`;
  const inConst = object.constellation ? (kids ? ` Vive en la constelación ${object.constellation}.` : ` En ${object.constellation}.`) : "";
  const bright = brightnessText(object.mag, kids);

  let what;
  let tip;
  switch (object.kind) {
    case "sun":
      what = kids ? "Es el Sol, nuestra estrella. ¡Nos da luz y calor!" : "El Sol, la estrella del Sistema Solar.";
      tip = kids ? "Nunca lo mires directo ni con binoculares: puede lastimar tus ojos." : "Nunca lo observes sin filtro solar certificado.";
      break;
    case "planet":
      what = kids
        ? `Es ${object.name}, un planeta: un mundo que gira alrededor del Sol, como la Tierra.`
        : `${object.name}, planeta del Sistema Solar. Brilla con luz reflejada del Sol y casi no titila.`;
      tip = kids ? "Truco: las estrellas titilan, los planetas brillan quietitos." : "Con binoculares o telescopio se distingue su disco; cambia de lugar entre las estrellas con los días.";
      break;
    case "star":
      what = kids
        ? `Es ${object.name}, una estrella: un sol lejano, tan lejos que lo vemos como un puntito.`
        : `${object.name}, estrella.${inConst}`;
      tip = kids ? `${bright}${inConst}` : `${bright} Usala como guía para orientarte por las constelaciones.`;
      break;
    case "dso": {
      const [adult, child] = DSO_TEXT[object.category] ?? ["un objeto de cielo profundo", "algo muy lejano y misterioso"];
      what = kids ? `Es ${object.code ?? ""} ${object.name}: ${child}.` : `${object.code ? `${object.code} · ` : ""}${object.name}: ${adult}.${inConst}`;
      tip = kids ? bright : `${bright} Se aprecia mejor lejos de las luces de la ciudad.`;
      break;
    }
    case "custom":
      what = kids ? `Es ${object.code}, ¡un objeto que registraste vos en tu catálogo!` : `${object.code} · ${object.name}: objeto de tu catálogo propio (${object.category ?? "sin tipo"}).`;
      tip = object.note || (kids ? "Podés sumarle notas en la bitácora." : "Agregá notas y marcalo cada vez que lo observes.");
      break;
    default:
      what = object.name;
      tip = bright;
  }
  return { where, what, tip: tip?.trim() ?? "" };
}
