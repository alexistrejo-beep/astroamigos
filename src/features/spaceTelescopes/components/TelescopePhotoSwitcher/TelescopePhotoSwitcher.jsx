import { useState } from "react";
import { PHOTO_SORTS } from "../../data/telescopePresetPhotos";
import { spaceTelescopes } from "../../data/spaceTelescopesData";
import { useDynamicTelescopePhotos } from "../../hooks/useDynamicTelescopePhotos";
import { formatRelativeTime } from "../../utils/photoUtils";
import NewPhotosBadge from "../NewPhotosBadge/NewPhotosBadge";
import PhotoEditForm from "../PhotoEditForm/PhotoEditForm";
import PhotoSortToggle from "../PhotoSortToggle/PhotoSortToggle";
import PhotoThumbStrip from "../PhotoThumbStrip/PhotoThumbStrip";
import PhotoUploadButton from "../PhotoUploadButton/PhotoUploadButton";
import TelescopeImage from "../TelescopeImage/TelescopeImage";
import "./TelescopePhotoSwitcher.css";

const SOURCE_LABELS = { preset: "Precargada", upload: "Subida en este navegador", remote: "Comunidad", gallery: "Desde la Galería" };

/**
 * Selector de fotos de un telescopio:
 * carrusel + miniaturas, subir foto, editar título/pie/nota, destacar y elegir la foto principal.
 * Se renueva solo cuando llegan fotos nuevas (useDynamicTelescopePhotos).
 */
export default function TelescopePhotoSwitcher({ telescope, isKids = false }) {
  const telescopeId = telescope?.id ?? null;
  const { photos, activePhoto, sort, setSort, newCount, isNew, markSeen, addPhoto, updatePhoto, setActive, removePhoto, syncMode, status, clearError } =
    useDynamicTelescopePhotos({ telescopeId });

  const [viewingId, setViewingId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [feedback, setFeedback] = useState("");

  const viewing = photos.find((photo) => photo.id === viewingId) ?? activePhoto ?? photos[0] ?? null;
  const index = viewing ? photos.findIndex((photo) => photo.id === viewing.id) : -1;
  const isActive = Boolean(viewing && activePhoto && viewing.id === activePhoto.id);

  const show = (photoId) => {
    setViewingId(photoId);
    setEditing(false);
    setFeedback("");
  };
  const step = (delta) => {
    if (!photos.length) return;
    show(photos[(index + delta + photos.length) % photos.length].id);
  };

  const run = async (action, okMessage) => {
    try {
      clearError();
      await action();
      setFeedback(okMessage);
    } catch (error) {
      setFeedback(error?.message ?? "Algo salió mal.");
    }
  };

  const handleUpload = async (file, { makeActive }) => {
    const id = await addPhoto({ file, makeActive });
    markSeen(); // la acabas de subir tú: no cuenta como "nueva"
    show(id);
    setFeedback(makeActive ? "Foto subida y elegida como principal." : "Foto subida.");
    return id;
  };

  const showNewest = () => {
    setSort(PHOTO_SORTS.RECENT);
    const newest = photos.filter((photo) => isNew(photo.id)).sort((a, b) => b.createdAt - a.createdAt)[0];
    if (newest) show(newest.id);
    markSeen();
  };

  if (!telescope) return null;

  return (
    <section className="photo-switcher" style={{ "--accent": telescope.accent }} aria-label={`Fotos de ${telescope.shortName}`}>
      <div
        className="photo-switcher__stage"
        tabIndex={photos.length > 1 ? 0 : -1}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        aria-roledescription="carrusel"
        aria-label={isKids ? "Fotos: usa las flechas para cambiar" : "Carrusel de fotos; usa las flechas del teclado"}
      >
        <TelescopeImage telescope={telescope} photo={viewing} showCredit>
          {isActive && <span className="photo-switcher__flag photo-switcher__flag--active">★ Principal</span>}
          {viewing && isNew(viewing.id) && <span className="photo-switcher__flag photo-switcher__flag--new">Nueva</span>}
          {photos.length > 1 && (
            <>
              <button type="button" className="photo-switcher__arrow photo-switcher__arrow--prev" onClick={() => step(-1)} aria-label="Foto anterior">‹</button>
              <button type="button" className="photo-switcher__arrow photo-switcher__arrow--next" onClick={() => step(1)} aria-label="Foto siguiente">›</button>
              <span className="photo-switcher__counter" aria-live="polite">{index + 1} / {photos.length}</span>
            </>
          )}
        </TelescopeImage>
      </div>

      {viewing && !editing && (
        <div className="photo-switcher__info">
          <div className="photo-switcher__title-row">
            <h4>{viewing.title}</h4>
            {viewing.featured && <span className="photo-switcher__featured" title="Destacada">★ Destacada</span>}
          </div>
          {viewing.caption && <p className="photo-switcher__caption">{viewing.caption}</p>}
          {viewing.note && <p className="photo-switcher__note"><span aria-hidden="true">✎</span> {viewing.note}</p>}
          <p className="photo-switcher__meta">
            {SOURCE_LABELS[viewing.source] ?? viewing.source}
            {viewing.source !== "preset" && viewing.createdAt ? ` · ${formatRelativeTime(viewing.createdAt)}` : ""}
          </p>
        </div>
      )}

      {viewing && editing && (
        <PhotoEditForm
          key={viewing.id}
          photo={viewing}
          telescopes={spaceTelescopes}
          onCancel={() => setEditing(false)}
          onSave={async (changes) => {
            await updatePhoto(viewing.id, changes);
            setEditing(false);
            setFeedback(changes.telescopeId && changes.telescopeId !== telescopeId ? "Foto movida a otro telescopio." : "Cambios guardados.");
          }}
        />
      )}

      {viewing && !editing && (
        <div className="photo-switcher__actions">
          <button type="button" className="is-primary" disabled={isActive} onClick={() => run(() => setActive(viewing.id), "Ahora es la foto principal.")}>
            ★ {isActive ? "Es la principal" : isKids ? "Usar esta foto" : "Usar como principal"}
          </button>
          <button type="button" onClick={() => setEditing(true)}>✎ Editar</button>
          <button type="button" aria-pressed={viewing.featured} onClick={() => run(() => updatePhoto(viewing.id, { featured: !viewing.featured }), viewing.featured ? "Ya no es destacada." : "Marcada como destacada.")}>
            {viewing.featured ? "☆ Quitar destacado" : "★ Destacar"}
          </button>
          {viewing.removable && (
            <button type="button" className="is-danger" onClick={() => {
              if (window.confirm(`¿Quitar la foto «${viewing.title}»?`)) run(() => { removePhoto(viewing.id); setViewingId(null); }, "Foto quitada.");
            }}>
              🗑 Quitar
            </button>
          )}
        </div>
      )}

      <p className="photo-switcher__feedback" role="status" aria-live="polite">{status?.error || feedback}</p>

      <div className="photo-switcher__toolbar">
        <PhotoSortToggle sort={sort} onChange={setSort} />
        <NewPhotosBadge count={newCount} onShow={showNewest} />
      </div>

      <PhotoThumbStrip photos={photos} selectedId={viewing?.id} activeId={activePhoto?.id} isNew={isNew} onSelect={show} />

      <div className="photo-switcher__upload">
        <PhotoUploadButton onUpload={handleUpload} defaultMakeActive label={isKids ? "Subir mi foto" : "Subir foto nueva"} />
        <p className="photo-switcher__sync">
          {syncMode === "firebase" ? "☁ Sincronizado con Firebase" : "💾 Guardado en este navegador"}
        </p>
      </div>
    </section>
  );
}
