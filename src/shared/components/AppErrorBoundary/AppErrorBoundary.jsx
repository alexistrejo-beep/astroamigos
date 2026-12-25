import { Component } from "react";

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (typeof this.props.onError === "function") this.props.onError(error, info);
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <section className="ui-state ui-state--error" role="alert">
        <h2>{this.props.title || "Algo salió mal"}</h2>
        <p>{this.props.message || "Recargá esta sección; el resto de AstroAmigos sigue disponible."}</p>
        <button type="button" onClick={this.reset}>Intentar de nuevo</button>
      </section>
    );
  }
}
