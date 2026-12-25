import "./HomeAccessGrid.css";

const sections = [
  { id: "galeria", index: "01", title: "Galería", copy: "Comparte fotografías y descubre registros comunitarios." },
  { id: "investigacion", index: "02", title: "Foro / Investigación", copy: "Busca con Wikipedia y guías astronómicas verificables.", icon: "⌕" },
  { id: "luna", index: "03", title: "Calendario Lunar", copy: "Consulta fases y observación lunar." },
  { id: "cielo", index: "04", title: "Calendario del Cielo", copy: "Explora eventos según ubicación y horario." },
];

export default function HomeAccessGrid({ onNavigate }) {
  return (
    <section className="home-access" aria-labelledby="home-access-title">
      <div className="home-access__heading">
        <p className="eyebrow">Mapa de exploración</p>
        <h2 id="home-access-title">¿Por dónde quieres comenzar?</h2>
      </div>
      <div className="home-access__grid">
        {sections.map((item) => (
          <button key={item.id} onClick={() => onNavigate(item.id)}>
            <span className="home-access__index mono">{item.index}</span>
            {item.icon && <span className="home-access__icon" aria-hidden="true">{item.icon}</span>}
            <strong>{item.title}</strong>
            <span>{item.copy}</span>
            <b>Explorar ↗</b>
          </button>
        ))}
      </div>
    </section>
  );
}
