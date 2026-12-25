export function lunarInterference(illumination = 0) {
  const percent = illumination * 100;
  if (percent >= 80) return { label: "Muy alta", tone: "rojo" };
  if (percent >= 55) return { label: "Alta", tone: "amarillo" };
  if (percent >= 18) return { label: "Moderada", tone: "amarillo" };
  return { label: "Baja", tone: "verde" };
}

export function observationGuide(illumination = 0) {
  const percent = illumination * 100;
  if (percent >= 80) return {
    title: "Luna muy iluminada",
    text: "Es un buen momento para superficie lunar. La luz lunar reduce el contraste de objetos débiles.",
    targets: ["Relieve cerca del terminador", "Mares lunares", "Cráteres y sistemas de rayos", "Efecto de cercanía y brillo"],
  };
  if (percent >= 55) return {
    title: "Fase gibosa",
    text: "Hay buen contraste en bordes y terminador.",
    targets: ["Cadenas de cráteres", "Mares lunares", "Cordilleras y terminador"],
  };
  if (percent >= 18) return {
    title: "Iluminación moderada",
    text: "Combina detalles lunares con objetos celestes brillantes.",
    targets: ["Terminador", "Cráteres destacados", "Planetas visibles"],
  };
  return {
    title: "Cielo oscuro",
    text: "Poca luz lunar favorece objetos débiles.",
    targets: ["Cúmulos abiertos", "Nebulosas brillantes", "Planetas visibles"],
  };
}
