// Rutas de AstroAmigos en la dirección del navegador (con "#", funciona en cualquier hosting estático).
// sección interna ↔ ruta pública. Ejemplo: "luna" ↔ "#/luna", "astro-hub" ↔ "#/observatorio".

export const ROUTES = {
  inicio: "",
  juego: "juego",
  galeria: "galeria",
  investigacion: "investigacion",
  luna: "luna",
  "astro-hub": "observatorio",
  cielo: "cielo",
  "mi-cielo": "mi-cielo",
  telescopios: "telescopios",
  colectas: "colectas",
};

const SECTION_BY_PATH = Object.fromEntries(Object.entries(ROUTES).map(([section, path]) => [path, section]));

/** "#/juego?objeto=m42" → { section: "juego", options: { focusObjectId: "m42" } }. Rutas desconocidas → inicio. */
export function routeFromHash(hash = "") {
  const raw = String(hash).replace(/^#\/?/, "");
  const [path = "", query = ""] = raw.split("?");
  const section = SECTION_BY_PATH[decodeURIComponent(path).toLowerCase()] ?? "inicio";
  const params = new URLSearchParams(query);
  const options = {};
  const objeto = params.get("objeto");
  if (section === "juego" && objeto && /^[\w-]{1,40}$/.test(objeto)) options.focusObjectId = objeto;
  return { section, options };
}

/** { section, options } → "#/ruta" (con ?objeto= si corresponde). */
export function hashFromRoute({ section, options = {} }) {
  const path = ROUTES[section] ?? "";
  const query = section === "juego" && options.focusObjectId ? `?objeto=${encodeURIComponent(options.focusObjectId)}` : "";
  return `#/${path}${query}`;
}
