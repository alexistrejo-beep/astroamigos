import "./PhotoCard.css";

export default function PhotoCard({ photo, onOpen }) {
  return (
    <article className="photo-card">
      <button className="photo-card__image" onClick={() => onOpen(photo)} aria-label={`Ver ${photo.title}`}>
        <img src={photo.image} alt={photo.title} />
        <span className="photo-card__category mono">{photo.category}</span>
      </button>
      <div className="photo-card__body">
        <h2>{photo.title}</h2>
        <p>por {photo.author}</p>
        <small>{photo.date || "Fecha no indicada"} · {photo.location || "Ubicación no indicada"}</small>
        <small>{photo.equipment || "Equipo no indicado"} · {photo.origin || "Origen no indicado"}</small>
        <button onClick={() => onOpen(photo)}>Explorar registro <span>↗</span></button>
      </div>
    </article>
  );
}
