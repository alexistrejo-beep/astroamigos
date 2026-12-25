import { useState } from "react";
import { isSafeImageSrc } from "../../utils/photoUtils";
import TelescopeIllustration from "../TelescopeIllustration/TelescopeIllustration";
import "./TelescopeImage.css";

/**
 * Foto del telescopio con respaldo automático a una ilustración si no carga.
 * `photo` (opcional) reemplaza la imagen por defecto: { src, title, credit, isIllustration }.
 */
export default function TelescopeImage({ telescope, photo = null, showCredit = false, className = "", children }) {
  const image = photo
    ? { src: photo.src, alt: photo.title ? `${telescope?.shortName ?? ""}: ${photo.title}` : telescope?.image?.alt, credit: photo.credit, isIllustration: photo.isIllustration }
    : telescope?.image ?? {};
  const src = isSafeImageSrc(image.src) ? image.src : null;
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;
  const accent = telescope?.accent ?? "#78aaff";

  return (
    <figure className={`telescope-image ${className}`} style={{ "--accent": accent }}>
      <div className="telescope-image__frame">
        {failed ? (
          <TelescopeIllustration telescopeId={telescope?.id} accent={accent} title={image.alt} />
        ) : (
          <img key={src} src={src} alt={image.alt ?? telescope?.name ?? ""} loading="lazy" decoding="async" onError={() => setFailedSrc(src)} />
        )}
        {!failed && image.isIllustration && <span className="telescope-image__tag">Ilustración</span>}
        {children}
      </div>
      {showCredit && (
        <figcaption>{failed ? "Ilustración: AstroAmigos (la foto original no pudo cargarse)" : image.credit}</figcaption>
      )}
    </figure>
  );
}
