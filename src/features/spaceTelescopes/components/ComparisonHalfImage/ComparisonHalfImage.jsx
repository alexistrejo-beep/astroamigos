import "./ComparisonHalfImage.css";

/**
 * Muestra una mitad (izquierda o derecha) de una imagen oficial "lado a lado".
 * La imagen se dibuja al 200 % de ancho y se desplaza; un leve zoom oculta la línea divisoria central.
 */
export default function ComparisonHalfImage({ src, side = "left", alt = "", onError, eager = false }) {
  return (
    <div className={`comparison-half comparison-half--${side === "right" ? "right" : "left"}`}>
      <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" draggable="false" onError={onError} />
    </div>
  );
}
