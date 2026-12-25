import { useDynamicTelescopePhotos } from "../../hooks/useDynamicTelescopePhotos";
import { formatLongDate, getTimeInSpace } from "../../utils/telescopeUtils";
import TelescopeImage from "../TelescopeImage/TelescopeImage";
import "./TelescopeCard.css";

/** Tarjeta resumen: foto, estado, ubicación, explicación según el modo y qué aporta a la ciencia. */
export default function TelescopeCard({ telescope, isKids = false, onOpenDetail }) {
  const { activePhoto, photos, newCount } = useDynamicTelescopePhotos({ telescopeId: telescope?.id ?? null });
  if (!telescope) return null;
  const { shortName, nickname, accent, status, launch, location } = telescope;
  const explanation = isKids ? telescope.kids?.summary : telescope.science?.summary;
  const benefits = (telescope.benefits ?? []).slice(0, 3);
  const timeInSpace = getTimeInSpace(launch?.date);

  return (
    <article className={`telescope-card${isKids ? " is-kids" : ""}`} style={{ "--accent": accent }}>
      <TelescopeImage telescope={telescope} photo={activePhoto}>
        <button type="button" className="telescope-card__photos" onClick={() => onOpenDetail?.(telescope.id)} aria-label={`Cambiar foto de ${shortName} (${photos.length} fotos)`}>
          📷 {isKids ? "Fotos" : "Cambiar foto"} · {photos.length}
          {newCount > 0 && <span className="telescope-card__photos-new">+{newCount}</span>}
        </button>
      </TelescopeImage>

      <div className="telescope-card__body">
        <div className="telescope-card__meta">
          <span className={`telescope-card__status telescope-card__status--${status?.tone ?? "active"}`}>
            <span aria-hidden="true" /> {status?.label}
          </span>
          <span className="telescope-card__nickname">{nickname}</span>
        </div>

        <h2>{shortName}</h2>

        <dl className="telescope-card__facts">
          <div>
            <dt>{isKids ? "Salió al espacio" : "Lanzamiento"}</dt>
            <dd>{formatLongDate(launch?.date)}{timeInSpace && <small> · hace {timeInSpace}</small>}</dd>
          </div>
          <div>
            <dt>{isKids ? "¿Dónde vive?" : "Órbita / ubicación"}</dt>
            <dd>{isKids ? location?.kids : location?.label}</dd>
          </div>
        </dl>

        <p className="telescope-card__explanation" aria-live="polite">{explanation}</p>

        <section className="telescope-card__benefits" aria-label={`Qué aporta ${shortName} a la ciencia`}>
          <h3>{isKids ? "¿Para qué nos ayuda?" : "Qué aporta a la ciencia"}</h3>
          <ul>
            {benefits.map((benefit) => (
              <li key={benefit.title}>
                <span aria-hidden="true">{benefit.icon}</span>
                <span>{isKids ? benefit.kids : benefit.title}</span>
              </li>
            ))}
          </ul>
        </section>

        <button type="button" className="telescope-card__more" onClick={() => onOpenDetail?.(telescope.id)}>
          {isKids ? "¡Quiero saber más!" : "Ver ficha completa"} <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}
