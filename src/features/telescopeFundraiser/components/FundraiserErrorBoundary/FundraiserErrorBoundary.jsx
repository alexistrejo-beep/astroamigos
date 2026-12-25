import { Component } from "react";
import "./FundraiserErrorBoundary.css";

export default class FundraiserErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error) { console.error("Fundraiser local error:", error); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <section className="fundraiser-error-boundary" role="alert">
        <h2>No se pudo mostrar esta colecta</h2>
        <p>El resto de AstroAmigos sigue disponible. Intentá abrir nuevamente la sección.</p>
        <button type="button" onClick={() => this.setState({ hasError: false })}>Intentar de nuevo</button>
      </section>
    );
  }
}
