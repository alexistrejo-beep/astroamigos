import { INVITATION, QUOTE } from "../../data/homeContent";
import "./QuoteHero.css";

const STARS = [[8, 18], [22, 72], [35, 12], [48, 88], [62, 26], [74, 64], [88, 14], [93, 80], [15, 45], [56, 52], [80, 40], [40, 34]];

/** Portada: frase de Carl Sagan como gancho, invitación y escena orbital animada. */
export default function QuoteHero({ onStart, onShare }) {
  return (
    <section className="quote-hero">
      <div className="quote-hero__sky" aria-hidden="true">
        {STARS.map(([x, y], i) => <span key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 5) * 0.7}s` }} />)}
      </div>

      <div className="quote-hero__text">
        <p className="eyebrow">AstroAmigos · Observatorio comunitario</p>
        <blockquote>
          <p>«{QUOTE.text}»</p>
          <footer>— {QUOTE.author}, <cite>{QUOTE.source}</cite></footer>
        </blockquote>
        <p className="quote-hero__invite">{INVITATION}</p>
        <div className="quote-hero__cta">
          <button type="button" className="primary" onClick={onStart}>Empezar a explorar ✦</button>
          <button type="button" onClick={onShare}>Compartir una foto</button>
        </div>
      </div>

      <svg className="quote-hero__orbits" viewBox="0 0 320 320" aria-hidden="true">
        <defs>
          <radialGradient id="hero-sun"><stop offset="0" stopColor="#fff6d8" /><stop offset="0.5" stopColor="#ffcf5a" /><stop offset="1" stopColor="#ffcf5a" stopOpacity="0" /></radialGradient>
          <radialGradient id="hero-planet" cx="0.35" cy="0.35"><stop offset="0" stopColor="#9fc2ff" /><stop offset="1" stopColor="#2b4fa8" /></radialGradient>
        </defs>
        <circle cx="160" cy="160" r="48" fill="url(#hero-sun)" />
        <circle cx="160" cy="160" r="86" className="orbit" />
        <circle cx="160" cy="160" r="128" className="orbit" />
        <circle cx="160" cy="160" r="152" className="orbit orbit--dashed" />
        <g className="spin spin--slow"><circle cx="288" cy="160" r="11" fill="url(#hero-planet)" />
          <g className="spin-local"><circle cx="306" cy="160" r="3.5" fill="#e8e4d8" /></g>
        </g>
        <g className="spin spin--fast"><circle cx="160" cy="74" r="6" fill="#ff7a4d" /></g>
        <g className="spin spin--slowest"><ellipse cx="8" cy="160" rx="13" ry="3.5" fill="none" stroke="#d9c38a" strokeWidth="1.5" /><circle cx="8" cy="160" r="7" fill="#e8cf8f" /></g>
      </svg>
    </section>
  );
}
