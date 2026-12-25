import { getHostname, getSafeUrl } from "../../utils/urlValidator";
import "./ExternalLink.css";

/**
 * Enlace externo seguro: solo https://, pestaña nueva y rel="noopener noreferrer".
 * Si la URL no es válida se muestra un texto deshabilitado en lugar de un enlace roto.
 */
export default function ExternalLink({ href, children, className = "", onOpen, showIcon = true }) {
  const safeUrl = getSafeUrl(href);

  if (!safeUrl) {
    return (
      <span className={`external-link external-link--disabled ${className}`} aria-disabled="true" title="Enlace no disponible">
        {children}
        <span className="external-link__note"> · no disponible</span>
      </span>
    );
  }

  const handleClick = () => {
    try {
      onOpen?.({ url: safeUrl, hostname: getHostname(safeUrl) });
    } catch (error) {
      console.error("[AstroAmigos · Investigación] Error en el aviso de enlace externo", error);
    }
  };

  return (
    <a className={`external-link ${className}`} href={safeUrl} target="_blank" rel="noopener noreferrer" onClick={handleClick}>
      {children}
      {showIcon && <span className="external-link__icon" aria-hidden="true">↗</span>}
      <span className="external-link__sr"> (se abre en una pestaña nueva, fuera de AstroAmigos)</span>
    </a>
  );
}
