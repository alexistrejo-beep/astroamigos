import "./SkyFilters.css";

const CATEGORIES = [
  ["all","Todas"],["seasons","Solsticios/equinoccios"],["meteor","Lluvias de meteoros"],
  ["eclipses","Eclipses"],["planets","Planetas/oposiciones"],
];

export default function SkyFilters({ category,setCategory,proximity,setProximity,visibility,setVisibility }) {
  return (
    <div className="sky-filters">
      <label>Categoría
        <select value={category} onChange={(event)=>setCategory(event.target.value)}>
          {CATEGORIES.map(([value,label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label>Proximidad
        <select value={proximity} onChange={(event)=>setProximity(event.target.value)}>
          <option value="all">Todos</option><option value="soon">Próximos 180 días</option><option value="later">Más de 180 días</option>
        </select>
      </label>
      <label>Visibilidad
        <select value={visibility} onChange={(event)=>setVisibility(event.target.value)}>
          <option value="all">Todas</option><option value="norte">Hemisferio norte</option><option value="sur">Hemisferio sur</option>
        </select>
      </label>
    </div>
  );
}
