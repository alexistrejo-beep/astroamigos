import "./NewPhotosBadge.css";

/** Aviso "+N nuevas": aparece solo cuando llegan fotos nuevas. Al pulsarlo las muestra. */
export default function NewPhotosBadge({ count = 0, onShow }) {
  return (
    <span className="new-photos-badge__live" aria-live="polite">
      {count > 0 && (
        <button type="button" className="new-photos-badge" onClick={() => onShow?.()}>
          <span className="new-photos-badge__dot" aria-hidden="true" />
          +{count} {count === 1 ? "foto nueva" : "fotos nuevas"} · Ver
        </button>
      )}
    </span>
  );
}
