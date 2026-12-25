import { Component } from "react";
import "./AstroHubErrorBoundary.css";

export default class AstroHubErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error("AstroHub error", error, info); }

  render() {
    if (this.state.error) {
      return (
        <section className="astro-hub-error" role="alert">
          <h2>No pudimos mostrar esta parte</h2>
          <p>Probá nuevamente. El resto de AstroAmigos sigue disponible.</p>
          <button type="button" onClick={() => this.setState({ error: null })}>Reintentar</button>
        </section>
      );
    }
    return this.props.children;
  }
}
