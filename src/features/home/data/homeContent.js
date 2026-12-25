export const QUOTE = {
  text: "La imaginación a menudo nos lleva a mundos que nunca existieron, pero sin ella no vamos a ninguna parte.",
  author: "Carl Sagan",
  source: "Cosmos (1980)",
};

export const INVITATION =
  "Mira hacia arriba con nosotros. Aquí puedes jugar a cazar planetas y galaxias, compartir tus fotos del cielo, hacer preguntas con fuentes verificables, seguir a la Luna noche a noche, conocer tu cielo local y explorar lo que ven los telescopios espaciales.";

// `status`: "ready" = módulo disponible · "soon" = en construcción
export const SECTIONS = [
  { id: "juego", symbol: "✦", title: "Cazadores del Cielo", description: "Elige tu astrónomo/a, ponle nombre y completa misiones guiadas con la brújula.", status: "ready" },
  { id: "galeria", symbol: "▣", title: "Galería comunitaria", description: "Fotos de telescopios, galaxias, lunas y planetas, con sus datos de captura.", status: "ready" },
  { id: "investigacion", symbol: "⌕", title: "Investigación", description: "Pregunta con la lupita y recibe respuestas de Wikipedia y guías astronómicas.", status: "ready" },
  { id: "luna", symbol: "☾", title: "Calendario Lunar", description: "Fase actual, iluminación, calendario mensual y salida/puesta de la Luna.", status: "ready" },
  { id: "cielo", symbol: "◷", title: "Calendario del Cielo", description: "Eventos celestes con horarios adaptados a tu ciudad y zona horaria.", status: "ready" },
  { id: "mi-cielo", symbol: "◎", title: "Mi Cielo", description: "Tu hora local, hemisferio, ubicaciones guardadas y qué mirar en este momento.", status: "ready" },
  { id: "telescopios", symbol: "⌖", title: "Telescopios espaciales", description: "Webb, Hubble y Roman: fotos, comparaciones y explicación para niños.", status: "ready" },
  { id: "colectas", symbol: "✚", title: "Colectas de telescopios", description: "Ayuda a escuelas y a niñas y niños a tener su telescopio: mira cómo se revela con cada aporte.", status: "ready" },
];
