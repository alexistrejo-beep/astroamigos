import { EVENT_CATALOG } from "../data/eventCatalog";
import { computeAstroEvents } from "../../../shared/astronomy/astroEvents";

// Tipos del motor compartido → categorías del calendario "Cielo".
const CATEGORY_BY_KIND = { season: "seasons", meteor: "meteor", eclipse: "eclipses", planet: "planets" };
const SAME_EVENT_MS = 3 * 86400000;

/**
 * Eventos del cielo para una ubicación: calculados con efemérides (estaciones, planetas, eclipses
 * con visibilidad local, meteoros con altura del radiante) + curados que no se repitan. Sin Luna.
 */
export async function getSkyEvents(location) {
  await Promise.resolve();
  if (!Array.isArray(EVENT_CATALOG)) throw new Error("No se pudo cargar el catálogo de eventos.");
  const computed = computeAstroEvents({ from: new Date(Date.now() - 30 * 86400000), days: 430, location }).map((event) => ({
    id: event.id,
    title: event.title,
    category: CATEGORY_BY_KIND[event.kind],
    date: event.date,
    visibility: event.local?.visible === false ? "ninguna" : event.favored,
    summary: event.summary,
    safety: event.safety,
    source: event.source,
    sourceLabel: event.sourceLabel,
  }));
  const curated = EVENT_CATALOG.filter((item) => !computed.some((event) =>
    event.category === item.category && Math.abs(new Date(event.date) - new Date(item.date)) < SAME_EVENT_MS));
  return [...computed, ...curated]
    .map((event) => ({ ...event, dateObject: new Date(event.date) }))
    .sort((a, b) => a.dateObject - b.dateObject);
}
