import { useMemo, useState } from "react";
import { spaceTelescopes } from "../../data/spaceTelescopesData";
import { PHOTO_SORTS } from "../../data/telescopePresetPhotos";
import { useDynamicTelescopePhotos } from "../../hooks/useDynamicTelescopePhotos";
import { formatRelativeTime } from "../../utils/photoUtils";
import NewPhotosBadge from "../NewPhotosBadge/NewPhotosBadge";
import PhotoSortToggle from "../PhotoSortToggle/PhotoSortToggle";
import PhotoUploadButton from "../PhotoUploadButton/PhotoUploadButton";
import "./TelescopePhotosFeed.css";

const ALL = "todos";
const UNASSIGNED = "sin-asignar";
const SOURCE_LABELS = { preset: "Precargada", upload: "Subida en este navegador", remote: "Comunidad", gallery: "Galería" };
const PAGE_SIZE = 12;

/** Sección general: todas las fotos de telescopios, se renueva sola cuando llegan fotos nuevas. */
export default function TelescopePhotosFeed({ isKids = false, onOpenTelescope }) {
  const { photos, activeByTelescope, sort, setSort, newCount, isNew, markSeen, addPhoto, updatePhoto, syncMode, status } = useDynamicTelescopePhotos();
  const [filter, setFilter] = useState(ALL);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const telescopesById = useMemo(() => Object.fromEntries(spaceTelescopes.map((telescope) => [telescope.id, telescope])), []);

  const counts = useMemo(() => {
    const result = { [ALL]: photos.length, [UNASSIGNED]: 0 };
    for (const photo of photos) {
      const key = photo.telescopeId && telescopesById[photo.telescopeId] ? photo.telescopeId : UNASSIGNED;
      result[key] = (result[key] ?? 0) + 1;
    }
    return result;
  }, [photos, telescopesById]);

  const filtered = photos.filter((photo) => {
    if (filter === ALL) return true;
    if (filter === UNASSIGNED) return !photo.telescopeId || !telescopesById[photo.telescopeId];
    return photo.telescopeId === filter;
  });

  const filters = [
    { id: ALL, label: "Todos" },
    ...spaceTelescopes.map((telescope) => ({ id: telescope.id, label: telescope.shortName, accent: telescope.accent })),
    ...(counts[UNASSIGNED] ? [{ id: UNASSIGNED, label: "Sin asignar" }] : []),
  ];

  const showNew = () => {
    setSort(PHOTO_SORTS.RECENT);
    setFilter(ALL);
    markSeen();
  };

  return (
    <section className="photos-feed" aria-labelledby="photos-feed-title">
      <div className="photos-feed__head">
        <div>
          <p className="eyebrow">{isKids ? "Álbum del espacio" : "Galería de telescopios"}</p>
          <h2 id="photos-feed-title">{isKids ? "Fotos de los telescopios" : "Fotos de telescopios"}</h2>
          <p className="photos-feed__intro">
            {isKids
              ? "¡Aquí aparecen solas las fotos nuevas que suben los AstroAmigos!"
              : "Se actualiza sola con cada foto nueva: las que subes aquí, las de la Galería con categoría «Telescopios» y, si Firebase está configurado, las de toda la comunidad."}
          </p>
        </div>
        <PhotoUploadButton
          telescopes={spaceTelescopes}
          onUpload={async (file, { telescopeId, makeActive }) => {
            const id = await addPhoto({ file, telescopeId, makeActive });
            markSeen();
            return id;
          }}
        />
      </div>

      <div className="photos-feed__toolbar">
        <div className="photos-feed__filters" role="group" aria-label="Filtrar por telescopio">
          {filters.map((item) => (
            <button key={item.id} type="button" aria-pressed={filter === item.id} className={filter === item.id ? "is-active" : ""} style={item.accent ? { "--chip": item.accent } : undefined} onClick={() => { setFilter(item.id); setVisible(PAGE_SIZE); }}>
              {item.label} <span>{counts[item.id] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="photos-feed__right">
          <NewPhotosBadge count={newCount} onShow={showNew} />
          <PhotoSortToggle sort={sort} onChange={setSort} />
        </div>
      </div>

      {filtered.length ? (
        <ul className="photos-feed__grid">
          {filtered.slice(0, visible).map((photo) => {
            const telescope = telescopesById[photo.telescopeId];
            const isPrincipal = telescope && activeByTelescope?.[telescope.id] === photo.id;
            return (
              <li key={photo.id} className={`photos-feed__item${isNew(photo.id) ? " is-new" : ""}`} style={{ "--chip": telescope?.accent ?? "#8996b2" }}>
                <div className="photos-feed__thumb">
                  <img src={photo.src} alt={photo.title} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} />
                  {isNew(photo.id) && <span className="photos-feed__badge photos-feed__badge--new">Nueva</span>}
                  {isPrincipal && <span className="photos-feed__badge photos-feed__badge--active">★ Principal</span>}
                </div>
                <div className="photos-feed__body">
                  <span className="photos-feed__telescope">{telescope?.shortName ?? "Sin asignar"}</span>
                  <strong>{photo.title}</strong>
                  <small>
                    {SOURCE_LABELS[photo.source] ?? photo.source}
                    {photo.source !== "preset" && photo.createdAt ? ` · ${formatRelativeTime(photo.createdAt)}` : ""}
                    {photo.featured ? " · ★" : ""}
                  </small>
                  {telescope ? (
                    <button type="button" className="photos-feed__open" onClick={() => onOpenTelescope?.(telescope.id)}>
                      Cambiar o editar en la ficha →
                    </button>
                  ) : (
                    <label className="photos-feed__assign">
                      Asignar a
                      <select value="" onChange={(event) => event.target.value && updatePhoto(photo.id, { telescopeId: event.target.value })}>
                        <option value="">Elegir…</option>
                        {spaceTelescopes.map((item) => <option key={item.id} value={item.id}>{item.shortName}</option>)}
                      </select>
                    </label>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="photos-feed__empty">No hay fotos en este filtro todavía. ¡Sube la primera!</p>
      )}

      {filtered.length > visible && (
        <button type="button" className="photos-feed__more" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
          Ver más fotos ({filtered.length - visible})
        </button>
      )}

      <p className="photos-feed__sync">
        {syncMode === "firebase" ? "☁ Sincronizado con Firebase en tiempo real" : "💾 Modo local: los cambios se guardan en este navegador"}
        {status?.gallery === "error" ? " · No se pudo leer la Galería" : ""}
      </p>
    </section>
  );
}
