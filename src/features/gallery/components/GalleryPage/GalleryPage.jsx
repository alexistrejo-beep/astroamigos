import { useMemo, useState } from "react";
import { useGallery } from "../../hooks/useGallery";
import PhotoCard from "../PhotoCard/PhotoCard";
import PhotoFilters from "../PhotoFilters/PhotoFilters";
import UploadPhotoForm from "../UploadPhotoForm/UploadPhotoForm";
import PhotoDetailModal from "../PhotoDetailModal/PhotoDetailModal";
import FirebaseStatusNotice from "../FirebaseStatusNotice/FirebaseStatusNotice";
import "./GalleryPage.css";

export default function GalleryPage() {
  const { photos, status, error, source, refresh, createPhoto } = useGallery();
  const [category, setCategory] = useState("Todas");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return photos.filter((photo) => {
      const categoryMatch = category === "Todas" || photo.category === category;
      const text = `${photo.title} ${photo.author} ${photo.equipment} ${photo.camera} ${photo.location} ${photo.description}`.toLowerCase();
      return categoryMatch && (!needle || text.includes(needle));
    });
  }, [photos, category, search]);

  return (
    <section className="gallery">
      <header className="gallery__header">
        <div>
          <p className="eyebrow">Observatorio comunitario</p>
          <h1>Galería del cielo</h1>
          <p>Imágenes, equipo y relatos de quienes miran hacia arriba.</p>
          <p className="gallery__source">Origen: {source}</p>
        </div>
        <UploadPhotoForm onCreate={createPhoto} />
      </header>
      <PhotoFilters search={search} category={category} onSearch={setSearch} onCategory={setCategory} onRefresh={refresh} />
      <FirebaseStatusNotice status={status} />
      {status === "loading" && <p className="gallery__notice" role="status">Cargando galería…</p>}
      {status === "error" && <p className="gallery__notice" role="alert">{error} <button onClick={refresh}>Reintentar</button></p>}
      {status === "empty" && <div className="gallery__empty"><strong>La galería está vacía</strong><span>Sé la primera persona en compartir una fotografía.</span></div>}
      {status === "success" && filtered.length > 0 && (
        <div className="gallery__grid">
          {filtered.map((photo) => <PhotoCard key={photo.id} photo={photo} onOpen={setSelected} />)}
        </div>
      )}
      {status === "success" && filtered.length === 0 && (
        <div className="gallery__empty"><strong>Sin registros encontrados</strong><span>Prueba otra búsqueda o categoría.</span></div>
      )}
      <PhotoDetailModal photo={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
