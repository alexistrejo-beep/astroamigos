import { Component } from "react";
import "./ResearchErrorBoundary.css";

/**
 * Aísla los errores de render del módulo Investigación:
 * si algo falla aquí, el resto de AstroAmigos sigue funcionando.
 */
export default class ResearchErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[AstroAmigos · Investigación]", error, info?.componentStack);
  }

  handleReset() {
    this.setState({ error: null });
    try {
      this.props.onReset?.();
    } catch (error) {
      console.error("[AstroAmigos · Investigación] Error al reiniciar", error);
    }
  }

  render() {
    if (!this.state.error) return this.props.children;

    const { title = "Esta sección tuvo un problema", compact = false } = this.props;
    return (
      <div className={`research-boundary${compact ? " research-boundary--compact" : ""}`} role="alert">
        <span className="research-boundary__glyph" aria-hidden="true">✦</span>
        <div>
          <strong>{title}</strong>
          <p>El resto de AstroAmigos sigue funcionando. Puedes intentar cargar esta parte otra vez.</p>
        </div>
        <button type="button" onClick={this.handleReset}>Reintentar</button>
      </div>
    );
  }
}
