import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { EXPLANATION_MODES } from "../../data/spaceTelescopesData";
import { formatLongDate, getSafeUrl, getTimeInSpace } from "../../utils/telescopeUtils";
import KidsModeToggle from "../KidsModeToggle/KidsModeToggle";
import TelescopePhotoSwitcher from "../TelescopePhotoSwitcher/TelescopePhotoSwitcher";
import "./TelescopeDetailModal.css";

function ScienceView({ telescope }) {
  const { science, specs = [], instruments = [], benefits = [], launch, location, firstImages, status } = telescope;
  return (
    <>
      <p className="telescope-modal__lead">{science?.summary}</p>
      {(science?.paragraphs ?? []).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}

      <h3>Datos de la misión</h3>
      <dl className="telescope-modal__specs">
        <div><dt>Estado</dt><dd>{status?.label}{status?.detail && <small>{status.detail}</small>}</dd></div>
        <div><dt>Lanzamiento</dt><dd>{formatLongDate(launch?.date)}<small>{launch?.vehicle} · {launch?.site}</small></dd></div>
        {firstImages && <div><dt>Primeras imágenes</dt><dd>{formatLongDate(firstImages.date)}<small>{firstImages.description}</small></dd></div>}
        <div><dt>Órbita / ubicación</dt><dd>{location?.label}<small>{location?.detail}</small></dd></div>
        {specs.map((spec) => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}
      </dl>

      {instruments.length > 0 && (
        <>
          <h3>Instrumentos</h3>
          <ul className="telescope-modal__instruments">
            {instruments.map((instrument) => <li key={instrument.name}><strong>{instrument.name}</strong> {instrument.description}</li>)}
          </ul>
        </>
      )}

      <h3>Cómo beneficia a la ciencia</h3>
      <ul className="telescope-modal__benefits">
        {benefits.map((benefit) => (
          <li key={benefit.title}>
            <span aria-hidden="true">{benefit.icon}</span>
            <div><strong>{benefit.title}</strong><p>{benefit.science}</p></div>
          </li>
        ))}
      </ul>
    </>
  );
}

function KidsView({ telescope }) {
  const { kids, benefits = [], location, launch, shortName } = telescope;
  return (
    <>
      <p className="telescope-modal__lead telescope-modal__lead--kids">{kids?.summary}</p>
      {kids?.comparison && <p className="telescope-modal__bubble"><span aria-hidden="true">💡</span> {kids.comparison}</p>}

      <h3>¿Sabías que…?</h3>
      <ul className="telescope-modal__fun">
        {(kids?.funFacts ?? []).map((fact) => <li key={fact}><span aria-hidden="true">⭐</span> {fact}</li>)}
      </ul>

      <h3>¿Dónde vive {shortName}?</h3>
      <p>{location?.kids} Salió al espacio el {formatLongDate(launch?.date)}.</p>

      <h3>¿Para qué nos ayuda?</h3>
      <ul className="telescope-modal__benefits telescope-modal__benefits--kids">
        {benefits.map((benefit) => (
          <li key={benefit.title}><span aria-hidden="true">{benefit.icon}</span><div><p>{benefit.kids}</p></div></li>
        ))}
      </ul>
    </>
  );
}

/** Ficha completa del telescopio, con pestañas Científica / Para niños. */
export default function TelescopeDetailModal({ telescope, mode, onModeChange, onClose }) {
  const titleId = useId();
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, [telescope?.id]);

  if (!telescope || typeof document === "undefined") return null;

  const isKids = mode === EXPLANATION_MODES.KIDS;
  const timeInSpace = getTimeInSpace(telescope.launch?.date);
  const links = (telescope.links ?? []).map((link) => ({ ...link, safeUrl: getSafeUrl(link.url) })).filter((link) => link.safeUrl);

  return createPortal(
    <div className="telescope-modal" role="dialog" aria-modal="true" aria-labelledby={titleId} style={{ "--accent": telescope.accent }}>
      <button type="button" className="telescope-modal__backdrop" onClick={onClose} aria-label="Cerrar ficha" tabIndex={-1} />
      <div className={`telescope-modal__panel${isKids ? " is-kids" : ""}`}>
        <button ref={closeRef} type="button" className="telescope-modal__close" onClick={onClose} aria-label="Cerrar ficha">×</button>

        <div className="telescope-modal__media">
          <TelescopePhotoSwitcher telescope={telescope} isKids={isKids} />
          <div className="telescope-modal__badges">
            <span>{telescope.agencies}</span>
            {timeInSpace && <span>{timeInSpace} en el espacio</span>}
          </div>
        </div>

        <div className="telescope-modal__content">
          <p className="eyebrow">{telescope.nickname}</p>
          <h2 id={titleId}>{telescope.name}</h2>
          <KidsModeToggle mode={mode} onChange={onModeChange} compact label="Tipo de explicación" />

          <div className="telescope-modal__view" key={mode}>
            {isKids ? <KidsView telescope={telescope} /> : <ScienceView telescope={telescope} />}
          </div>

          {links.length > 0 && (
            <footer className="telescope-modal__links">
              <span>{isKids ? "Para ver con un adulto:" : "Fuentes oficiales:"}</span>
              {links.map((link) => (
                <a key={link.safeUrl} href={link.safeUrl} target="_blank" rel="noopener noreferrer">
                  {link.label} ↗<span className="telescope-modal__sr"> (se abre en una pestaña nueva)</span>
                </a>
              ))}
            </footer>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
