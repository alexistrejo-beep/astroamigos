import "./MySkyToolbox.css";

export const MY_SKY_BLOCKS = [
  { id: "mi-cielo-ubicacion", icon: "📍", title: "Ubicación y hemisferio", text: "Posadas, Misiones, Argentina por defecto. Agregá tu ciudad y elegí el hemisferio." },
  { id: "mi-cielo-ahora", icon: "🌌", title: "Mi cielo ahora", text: "Estado del cielo, ventana de observación, objetos y planetas visibles." },
  { id: "mi-cielo-boveda", icon: "🔭", title: "Bóveda celeste", text: "Planetario interactivo: arrastrá, hacé zoom y tocá estrellas y planetas." },
  { id: "mi-cielo-catalogo", icon: "🔎", title: "Consulta del catálogo", text: "Buscá objetos Messier y registrá los tuyos en Mi catálogo." },
  { id: "mi-cielo-bitacora", icon: "📒", title: "Bitácora de marcas", text: "Objetos que marcaste, con fecha, posición y notas." },
  { id: "mi-cielo-eventos", icon: "📅", title: "Próximos eventos", text: "Lluvias de meteoros, eclipses y fechas para ver el cielo." },
];

/** Cajitas de acceso a cada bloque de Mi cielo. */
export default function MySkyToolbox({ onOpen, title = "Todo Mi cielo" }) {
  return (
    <section className="my-sky-toolbox" aria-labelledby="my-sky-toolbox-title">
      <header>
        <p className="my-sky-toolbox__kicker">Observatorio personal</p>
        <h2 id="my-sky-toolbox-title">{title}</h2>
      </header>
      <ul>
        {MY_SKY_BLOCKS.map((block) => (
          <li key={block.id}>
            <button type="button" onClick={() => onOpen?.(block.id)}>
              <span className="my-sky-toolbox__icon" aria-hidden="true">{block.icon}</span>
              <strong>{block.title}</strong>
              <small>{block.text}</small>
              <span className="my-sky-toolbox__go" aria-hidden="true">Abrir →</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
