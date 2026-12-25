// Contenido educativo sobre las fases. Textos basados en las fuentes enlazadas abajo.
export const WHY_PHASES =
  "La Luna no produce luz propia: refleja la del Sol. Siempre tiene una mitad iluminada, pero a medida que gira alrededor de la Tierra vemos una parte distinta de esa mitad. Por eso su forma parece cambiar en un ciclo de unos 29,5 días (el mes sinódico).";

export const HEMISPHERE_NOTE =
  "Desde el hemisferio sur la Luna se ve «al revés» que desde el norte: la parte iluminada de la Luna creciente aparece a la izquierda en lugar de a la derecha. El dibujo es una representación simplificada: la inclinación real del borde de luz cambia con tu latitud y la hora.";

export const PHASE_STEPS = [
  { name: "Luna nueva", angle: 0, text: "La cara iluminada mira al Sol y no la vemos; sale y se pone casi con el Sol." },
  { name: "Creciente", angle: 45, text: "Un fino arco visible al atardecer, poco después de la puesta del Sol." },
  { name: "Cuarto creciente", angle: 90, text: "Vemos media Luna iluminada; suele verse por la tarde y la primera mitad de la noche." },
  { name: "Gibosa creciente", angle: 135, text: "Más de la mitad iluminada y creciendo." },
  { name: "Luna llena", angle: 180, text: "Toda la cara visible iluminada; sale cerca de la puesta del Sol y se ve toda la noche." },
  { name: "Gibosa menguante", angle: 225, text: "Empieza a reducirse; sale cada noche más tarde." },
  { name: "Cuarto menguante", angle: 270, text: "Otra vez media Luna, ahora el otro lado; suele verse en la segunda mitad de la noche y al amanecer." },
  { name: "Menguante", angle: 315, text: "Un arco fino antes del amanecer, hasta volver a Luna nueva." },
];

export const MOON_SOURCES = [
  { label: "NASA Science · Moon Phases", url: "https://science.nasa.gov/moon/moon-phases/" },
  { label: "Time and Date · Moon Phases", url: "https://www.timeanddate.com/moon/phases/" },
  { label: "USNO · Phases of the Moon", url: "https://aa.usno.navy.mil/data/moon_phases" },
];
