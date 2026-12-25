import "./AstroHubStatus.css";

export default function AstroHubStatus({ status, error }) {
  if (status === "idle") return <p className="astro-hub-status" role="status">Listo para explorar.</p>;
  if (status === "loading") return <p className="astro-hub-status" role="status">Preparando tu observatorio…</p>;
  if (status === "empty") return <p className="astro-hub-status">No hay datos disponibles todavía.</p>;
  if (status === "error") return <p className="astro-hub-status astro-hub-status--error" role="alert">{error || "No se pudo cargar esta sección."}</p>;
  return null;
}
