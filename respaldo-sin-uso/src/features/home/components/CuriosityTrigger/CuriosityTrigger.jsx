import { useState } from "react";
import { curiosityPrompts } from "../../data/curiosityPrompts";
import "./CuriosityTrigger.css";

export default function CuriosityTrigger({ onNavigate }) {
  const [index, setIndex] = useState(0);
  const prompt = curiosityPrompts[index];

  const next = () => setIndex((current) => (current + 1) % curiosityPrompts.length);

  return (
    <section className="curiosity-trigger" aria-labelledby="curiosity-title">
      <div>
        <p className="eyebrow">Chispa rápida</p>
        <h2 id="curiosity-title">¿Qué curiosidad te despierta hoy?</h2>
      </div>
      <div className="curiosity-trigger__card">
        <span>{prompt.label}</span>
        <p>{prompt.prompt}</p>
        <div>
          <button onClick={next}>Otra idea</button>
          <button onClick={() => onNavigate("investigacion")}>Investigar ↗</button>
        </div>
      </div>
    </section>
  );
}
