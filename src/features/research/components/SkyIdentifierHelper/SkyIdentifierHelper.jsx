import { useMemo, useState } from "react";
import "./SkyIdentifierHelper.css";

const INITIAL = { moment: "Noche", direction: "Sur", objectType: "Punto brillante" };

export default function SkyIdentifierHelper({ onOpenGuide }) {
  const [form, setForm] = useState(INITIAL);
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const suggestion = useMemo(() => {
    if (form.objectType === "Punto que se mueve") return "Podría ser un satélite o la Estación Espacial; confirma su trayectoria con una aplicación celeste.";
    if (form.objectType === "Parpadea con colores") return "Las luces que parpadean y cambian de color suelen ser aviones.";
    if (form.objectType === "Mancha tenue") return "Podría ser una nebulosa, galaxia o cúmulo desde cielos oscuros; usa un mapa celeste calibrado.";
    return form.moment === "Día"
      ? "Un objeto muy brillante de día puede ser Venus, pero confírmalo con efemérides y nunca apuntes ópticas al Sol."
      : "Si es estable y muy brillante después del ocaso o antes del amanecer, puede ser Venus, Júpiter o otro planeta según temporada.";
  }, [form]);

  return (
    <aside className="sky-id-helper">
      <p className="eyebrow">Orientación rápida</p>
      <h2>¿Qué estoy mirando?</h2>
      <label>Momento del día<select value={form.moment} onChange={update("moment")}><option>Día</option><option>Atardecer</option><option>Noche</option></select></label>
      <label>Dirección aproximada<select value={form.direction} onChange={update("direction")}><option>Norte</option><option>NE</option><option>Este</option><option>SE</option><option>Sur</option><option>SO</option><option>Oeste</option><option>NO</option></select></label>
      <label>Tipo de objeto<select value={form.objectType} onChange={update("objectType")}><option>Punto brillante</option><option>Punto que se mueve</option><option>Parpadea con colores</option><option>Mancha tenue</option></select></label>
      <div className="sky-id-helper__result"><strong>Posible orientación</strong><p>{suggestion}</p></div>
      <button type="button" onClick={onOpenGuide}>Abrir guía completa</button>
    </aside>
  );
}
