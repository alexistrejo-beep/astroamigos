import "./PhotoDetail.css";

export default function PhotoDetail({ photo, onClose }) {
  if (!photo) return null;
  const telescopeFields = [
    ["Tipo óptico", photo.opticalType],
    ["Apertura / distancia focal", photo.aperture],
    ["Montura", photo.mount],
    ["Accesorios", photo.accessories],
  ];
  const skyFields = [
    ["Equipo / cámara", photo.equipment || photo.camera],
    ["Exposición", photo.exposure],
    ["ISO / ganancia", photo.isoGain],
    ["Filtros", photo.filters],
    ["Cielo / Bortle", photo.skyLevel],
  ];
  const baseFields = [
    ["Fecha", photo.date],
    ["Lugar", photo.location],
  ];
  const fields = photo.category === "Telescopios" ? telescopeFields : skyFields;
  return (
    <div className="photo-detail" role="dialog" aria-modal="true" aria-label={photo.title}>
      <button className="photo-detail__backdrop" onClick={onClose} aria-label="Cerrar" />
      <div className="photo-detail__panel">
        <button className="photo-detail__close" onClick={onClose}>×</button>
        <div className="photo-detail__image"><img src={photo.image} alt={photo.title} /></div>
        <div className="photo-detail__copy">
          <p className="eyebrow">{photo.category}</p>
          <h2>{photo.title}</h2>
          <p className="photo-detail__author">Registro de {photo.author}</p>
          <p className="photo-detail__origin">Capturada: {photo.captureDate || photo.date || "fecha no indicada"} · Origen: {photo.origin || "comunidad"}</p>
          <p className="photo-detail__description">{photo.description}</p>
          <dl>
            {[...fields, ...baseFields].map(([key, value]) => (
              <div key={key}><dt>{key}</dt><dd>{value || "No indicado"}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
