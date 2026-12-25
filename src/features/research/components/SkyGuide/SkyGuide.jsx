import { useMemo, useState } from "react";
import "./SkyGuide.css";

const INITIAL = { direction: "Sur", height: "Media", brightness: "Brillante", moment: "Noche", place: "" };

export default function SkyGuide() {
  const [form, setForm] = useState(INITIAL);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const suggestion = useMemo(() => {
    const altitude = form.height === "Alta" ? "cerca del cenit" : form.height === "Baja" ? "cerca del horizonte" : "a altura intermedia";
    const direction = form.direction === "Sin rumbo" ? "ubicación indeterminada" : `dirección ${form.direction.toLowerCase()}`;
    const bright = form.brightness === "Brillante" ? "un objeto destacado" : form.brightness === "Débil" ? "un objeto tenue o cercano a la iluminación ambiental" : "un objeto de brillo intermedio";
    return `Busca ${altitude}, hacia ${direction}. Podría corresponder a ${bright} ${form.moment === "Noche" ? "bajo el cielo nocturno" : "en condiciones diurnas"}; confirma con una aplicación de orientación o mapa celeste calibrado en ${form.place.trim() || "tu ubicación"}.`;
  }, [form]);

  return (
    <aside className="sky-guide">
      <p className="eyebrow">Guía interactiva</p>
      <h2>¿Qué estoy mirando en el cielo?</h2>
      <p className="sky-guide__intro">Esta orientación es aproximada y no identifica objetos sin confirmar posición y hora.</p>
      <div className="sky-guide__fields">
        {[
          ["direction", "Dirección", ["Norte", "Este", "Sur", "Oeste", "Sin rumbo"]],
          ["height", "Altura", ["Baja", "Media", "Alta"]],
          ["brightness", "Brillo", ["Débil", "Intermedio", "Brillante"]],
          ["moment", "Momento", ["Día", "Atardecer", "Noche"]],
        ].map(([name, label, options]) => (
          <label key={name}>{label}<select name={name} value={form[name]} onChange={update}>{options.map((option) => <option key={option}>{option}</option>)}</select></label>
        ))}
        <label>Ubicación<input name="place" value={form.place} onChange={update} placeholder="Ciudad o región" /></label>
      </div>
      <div className="sky-guide__result"><span>Orientación sugerida</span><p>{suggestion}</p></div>
    </aside>
  );
}
