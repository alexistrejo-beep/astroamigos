import { PHOTO_SORT_OPTIONS } from "../../data/telescopePresetPhotos";
import "./PhotoSortToggle.css";

/** Orden de las fotos: "Más recientes" / "Destacadas". */
export default function PhotoSortToggle({ sort, onChange }) {
  return (
    <div className="photo-sort" role="group" aria-label="Ordenar fotos">
      {PHOTO_SORT_OPTIONS.map((option) => (
        <button key={option.id} type="button" aria-pressed={sort === option.id} className={sort === option.id ? "is-active" : ""} onClick={() => onChange?.(option.id)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
