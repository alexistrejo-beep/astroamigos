import "./TelescopeComparison.css";

/** Tabla comparativa rápida de los telescopios. */
export default function TelescopeComparison({ telescopes = [], rows = [], isKids = false }) {
  if (!telescopes.length || !rows.length) return null;

  return (
    <section className="telescope-comparison" aria-labelledby="telescope-comparison-title">
      <p className="eyebrow">{isKids ? "Mira las diferencias" : "En una mirada"}</p>
      <h2 id="telescope-comparison-title">{isKids ? "¿En qué se parecen y en qué no?" : "Comparación rápida"}</h2>
      <div className="telescope-comparison__scroll">
        <table>
          <thead>
            <tr>
              <th scope="col"><span className="telescope-comparison__sr">Característica</span></th>
              {telescopes.map((telescope) => (
                <th key={telescope.id} scope="col" style={{ "--accent": telescope.accent }}>{telescope.shortName}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row">{isKids && row.kidsLabel ? row.kidsLabel : row.label}</th>
                {telescopes.map((telescope) => <td key={telescope.id}>{row.values?.[telescope.id] ?? "—"}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
