import "./DonationButton.css";

/**
 * Botón solidario: lleva a las Colectas de Telescopios para Escuelas y Niños.
 *
 * variant="nav"  → compacto, para la barra superior (visible en todas las páginas).
 * variant="hero" → destacado, para el inicio, con una línea que explica su fin.
 * active         → marca el botón cuando la sección de colectas está abierta.
 */
export default function DonationButton({ onClick, variant = "nav", active = false, className = "" }) {
  const isHero = variant === "hero";
  return (
    <button
      type="button"
      className={`donation-button donation-button--${variant}${active ? " is-active" : ""}${className ? ` ${className}` : ""}`}
      onClick={onClick}
      aria-label="Donaciones para telescopios: ayuda a que escuelas y niñas y niños que no pueden costearlo tengan su propio telescopio"
      aria-current={active ? "page" : undefined}
    >
      <span className="donation-button__icon" aria-hidden="true">
        <svg viewBox="0 0 32 32" focusable="false">
          <g className="donation-button__scope">
            <rect x="5" y="11" width="17" height="6" rx="2" transform="rotate(-24 13 14)" />
            <rect x="20.5" y="6.2" width="4" height="7.4" rx="1.2" transform="rotate(-24 22.5 10)" />
            <path d="M13 17 L8.5 27 M13 17 L17.5 27 M13 17 V27" />
          </g>
          <path className="donation-button__star" d="M26 1.8 l1 2.3 2.3 1 -2.3 1 -1 2.3 -1 -2.3 -2.3 -1 2.3 -1z" />
          <path className="donation-button__heart" d="M27 18.5c-1.1-1.6-3.6-.9-3.6 1 0 1.6 2.2 3 3.6 4 1.4-1 3.6-2.4 3.6-4 0-1.9-2.5-2.6-3.6-1z" />
        </svg>
      </span>
      {isHero ? (
        <span className="donation-button__text">
          <strong>Donar para un telescopio</strong>
          <small>Para escuelas y para niñas y niños que sueñan con tener el suyo</small>
        </span>
      ) : (
        <span className="donation-button__text">
          <strong>Donar<span className="donation-button__long"> telescopios</span></strong>
        </span>
      )}
      <span className="donation-button__arrow" aria-hidden="true">→</span>
    </button>
  );
}
