import "./HeroSection.css";

export default function HeroSection({ onExplore }) {
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero__orb" aria-hidden="true" />
      <p className="eyebrow">AstroAmigos / Comienza aquí</p>
      <h1 id="home-title">
        «La imaginación a menudo nos lleva a mundos que nunca existieron,
        pero sin ella no vamos a ninguna parte.»
      </h1>
      <p className="home-hero__attribution">— Carl Sagan</p>
      <p className="home-hero__invitation">
        ¿Qué hay más allá de lo que se ve a simple vista? Explora lo que descubrieron
        otros, comparte una fotografía o comienza tu propia búsqueda hoy.
      </p>
      <button className="home-hero__cta" onClick={onExplore}>
        Despertar la curiosidad <span aria-hidden="true">↓</span>
      </button>
    </section>
  );
}
