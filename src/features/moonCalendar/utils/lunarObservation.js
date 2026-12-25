export const illuminationPercent = (fraction) => `${Math.round((fraction ?? 0) * 100)} %`;

export function minutesBetween(start, end) {
  if (!start || !end) return null;
  let minutes = (end.getTime() - start.getTime()) / 60000;
  if (minutes < 0) minutes += 24 * 60;
  return minutes;
}

export function approximateTransit(rise, set) {
  if (!rise || !set) return null;
  let duration = set.getTime() - rise.getTime();
  if (duration < 0) duration += 24 * 60 * 60 * 1000;
  return new Date(rise.getTime() + duration / 2);
}

export function cycleVariation(currentFraction, previousFraction) {
  const difference = (currentFraction - previousFraction) * 100;
  const sign = difference >= 0 ? "+" : "−";
  return `${sign}${Math.abs(difference).toFixed(1).replace(".0", "")} pts`;
}

export function lunarInterference(fraction) {
  const percent = (fraction ?? 0) * 100;
  if (percent >= 80) return "Muy alta";
  if (percent >= 55) return "Alta";
  if (percent >= 18) return "Moderada";
  return "Baja";
}

export function observationGuide({ illumination = 0, waxing = true, hemisphere = "south" }) {
  const percent = illumination * 100;
  let phaseText;
  let targets;

  if (percent >= 80) {
    phaseText = "Cerca de Luna llena: gran brillo lunar y poco contraste en el cielo profundo.";
    targets = waxing
      ? ["Relieve del terminador", "Mares lunares", "Sistemas de rayos brillantes", "Efecto de cercanía y brillo"]
      : ["Terminador", "Cráteres y macizos", "Sistemas de rayos brillantes"];
  } else if (percent >= 55) {
    phaseText = "Fase gibosa: buen contraste en bordes, cráteres y terminador.";
    targets = ["Bordes y terminador", "Mares lunares", "Cadenas de cráteres"];
  } else if (percent >= 18) {
    phaseText = "Iluminación moderada: combina observación lunar con objetos brillantes.";
    targets = ["Terminador", "Cráteres destacados", "Mares lunares"];
  } else {
    phaseText = "Poca luz lunar: favorece cielos oscuros y objetos débiles.";
    targets = ["Cúmulos abiertos", "Nebulosas brillantes", "Planetas visibles"];
  }

  const hemisphereText = hemisphere === "south"
    ? "Desde el Hemisferio Sur, orientate con el horizonte: la apariencia puede variar con la hora y el relieve local."
    : "Desde el Hemisferio Norte, la Luna creciente suele mostrar la iluminación hacia la derecha.";

  return { phaseText, targets, hemisphereText };
}
