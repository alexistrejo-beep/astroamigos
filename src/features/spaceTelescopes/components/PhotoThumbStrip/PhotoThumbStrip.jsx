import { useEffect, useRef } from "react";
import "./PhotoThumbStrip.css";

/** Tira de miniaturas: elegir foto, ver cuál es la principal (★) y cuáles son nuevas. */
export default function PhotoThumbStrip({ photos = [], selectedId, activeId, isNew = () => false, onSelect }) {
  const listRef = useRef(null);

  useEffect(() => {
    const selected = listRef.current?.querySelector(`[data-photo-id="${CSS.escape(String(selectedId ?? ""))}"]`);
    selected?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [selectedId]);

  if (!photos.length) return null;

  return (
    <ul className="photo-thumbs" ref={listRef} aria-label="Fotos disponibles">
      {photos.map((photo, index) => {
        const selected = photo.id === selectedId;
        return (
          <li key={photo.id} data-photo-id={photo.id}>
            <button
              type="button"
              className={selected ? "is-selected" : ""}
              aria-pressed={selected}
              aria-label={`Foto ${index + 1}: ${photo.title}${photo.id === activeId ? " (principal)" : ""}${isNew(photo.id) ? " (nueva)" : ""}`}
              onClick={() => onSelect?.(photo.id)}
            >
              <img src={photo.src} alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} />
              {photo.id === activeId && <span className="photo-thumbs__star" aria-hidden="true">★</span>}
              {isNew(photo.id) && <span className="photo-thumbs__new" aria-hidden="true">Nueva</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
