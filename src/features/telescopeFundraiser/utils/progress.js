import { REVEAL_STAGES, TELESCOPE_MODELS } from "../data/fundraiserCampaigns";
import { findCatalogModel } from "../data/telescopeCatalog";

/** Porcentaje recaudado (0–100, con un decimal). Nunca supera 100 aunque haya excedente. */
export function getPercent(raised, goal) {
  const r = Number(raised) || 0;
  const g = Number(goal) || 0;
  if (g <= 0) return 0;
  return Math.min(100, Math.max(0, Math.floor((r / g) * 1000) / 10));
}

export const isCompleted = (campaign) => (Number(campaign?.raised) || 0) >= (Number(campaign?.goal) || Infinity);

export function getRemaining(campaign) {
  return Math.max(0, (Number(campaign?.goal) || 0) - (Number(campaign?.raised) || 0));
}

export function getSurplus(campaign) {
  return Math.max(0, (Number(campaign?.raised) || 0) - (Number(campaign?.goal) || 0));
}

/** Etapa visual actual de la imagen del telescopio. */
export function getRevealStage(percent) {
  let stage = REVEAL_STAGES[0];
  for (const item of REVEAL_STAGES) if (percent >= item.at) stage = item;
  return stage;
}

/** Modelo genérico o del catálogo con precios de tienda (mismos campos: name, art, level, uses, kids). */
export const findModel = (modelId) => TELESCOPE_MODELS.find((model) => model.id === modelId) ?? findCatalogModel(modelId) ?? TELESCOPE_MODELS[0];

/** Texto relativo en español: "hace 3 días", "hace un momento". */
export function timeAgo(value, now = Date.now()) {
  const millis = typeof value === "number" ? value : Date.parse(value);
  if (!Number.isFinite(millis)) return "";
  const seconds = Math.round((now - millis) / 1000);
  if (seconds < 45) return "hace un momento";
  const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
  const steps = [[60, "minute"], [3600, "hour"], [86400, "day"], [2592000, "month"], [31536000, "year"]];
  for (let i = steps.length - 1; i >= 0; i--) {
    const [size, unit] = steps[i];
    if (seconds >= size) return rtf.format(-Math.floor(seconds / size), unit);
  }
  return rtf.format(-Math.floor(seconds / 60), "minute");
}
