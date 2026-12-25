import { Component } from "react";
import "./MySkyErrorBoundary.css";

/**
 * Aísla errores de render dentro de Mi Cielo: si falla el mini Stellarium
 * (o una de sus piezas), el reloj, las ubicaciones y el calendario siguen funcionando.
 */
export default class MySkyErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(`[AstroAmigos · Mi Cielo${this.props.scope ? ` · ${this.props.scope}` : ""}]`, error, info?.componentStack);
  }

  handleReset() {
    this.setState({ error: null });
    try { this.props.onReset?.(); } catch (error) { console.error("[AstroAmigos · Mi Cielo] Error al reiniciar", error); }
  }

  render() {
    if (!this.state.error) return this.props.children;
    const { title = "Esta parte de Mi Cielo tuvo un problema", compact = false } = this.props;
    return (
      <div className={`my-sky-boundary${compact ? " my-sky-boundary--compact" : ""}`} role="alert">
        <span className="my-sky-boundary__glyph" aria-hidden="true">✦</span>
        <div>
          <strong>{title}</strong>
          <p>El resto de Mi Cielo sigue funcionando. Podés intentar cargar esta parte otra vez.</p>
        </div>
        <button type="button" onClick={this.handleReset}>Reintentar</button>
      </div>
    );
  }
}
