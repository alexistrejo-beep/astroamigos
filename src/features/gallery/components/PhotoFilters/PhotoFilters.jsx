import "./PhotoFilters.css";

export const CATEGORIES = ["Todas", "Telescopios", "Galaxias", "Nebulosas", "Lunas", "Planetas", "Campo amplio", "Otros"];

export default function PhotoFilters({ search, category, onSearch, onCategory, onRefresh }) {
  return (
    <div className="photo-filters">
      <label className="search-box">
        <span>⌕</span>
        <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar por título, autor o equipo…" />
      </label>
      <div className="category-tabs" aria-label="Filtrar por categoría">
        {CATEGORIES.map((item) => (
          <button key={item} className={category === item ? "active" : ""} onClick={() => onCategory(item)}>{item}</button>
        ))}
      </div>
      <button type="button" className="photo-filters__refresh" onClick={onRefresh}>Actualizar galería</button>
    </div>
  );
}
