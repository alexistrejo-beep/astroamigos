import { CURRENCIES } from "../data/fundraiserCampaigns";

const formatters = new Map();

/** Formatea un monto en la moneda indicada (es-AR, sin decimales cuando no hacen falta). */
export function formatMoney(amount, currency = "ARS") {
  const code = CURRENCIES.some((item) => item.code === currency) ? currency : "ARS";
  const value = Number(amount) || 0;
  const hasCents = Math.round(value * 100) % 100 !== 0;
  const key = `${code}-${hasCents}`;
  if (!formatters.has(key)) {
    formatters.set(key, new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: code,
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: hasCents ? 2 : 0,
    }));
  }
  return formatters.get(key).format(value);
}

/**
 * Convierte lo que escribe la persona en un número.
 * Acepta "25000", "25.000", "25.000,50", "25000.5" y "$ 25 000". Devuelve NaN si no es válido.
 */
export function parseAmount(input) {
  if (typeof input === "number") return input;
  let text = String(input ?? "").trim().replace(/[^\d.,-]/g, "");
  if (!text || text.includes("-")) return Number.NaN;
  const lastComma = text.lastIndexOf(",");
  const lastDot = text.lastIndexOf(".");
  if (lastComma > -1 && lastDot > -1) {
    // El separador que aparece último es el decimal
    text = lastComma > lastDot ? text.replace(/\./g, "").replace(",", ".") : text.replace(/,/g, "");
  } else if (lastComma > -1) {
    // "25,50" → decimal; "25,000" → miles
    text = /,\d{1,2}$/.test(text) ? text.replace(",", ".") : text.replace(/,/g, "");
  } else if ((text.match(/\./g) ?? []).length > 1 || /\.\d{3}$/.test(text)) {
    text = text.replace(/\./g, ""); // "25.000" o "1.250.000" → miles
  }
  const value = Number(text);
  return Number.isFinite(value) ? value : Number.NaN;
}

/** Redondea a centavos (o a enteros para monedas sin decimales de uso habitual). */
export function roundAmount(value, currency = "ARS") {
  const factor = currency === "CLP" ? 1 : 100;
  return Math.round(Number(value) * factor) / factor;
}

export function getSuggestedAmounts(currency) {
  return CURRENCIES.find((item) => item.code === currency)?.suggested ?? CURRENCIES[0].suggested;
}
