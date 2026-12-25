import {
  AMOUNT_LIMITS,
  CAMPAIGN_TYPES,
  CURRENCIES,
  DONATION_KINDS,
  TELESCOPE_MODELS,
  TEXT_LIMITS,
} from "../data/fundraiserCampaigns";
import { CATALOG_CURRENCY, PRICE_MARGINS, isCatalogModel } from "../data/telescopeCatalog";
import { parseAmount, roundAmount } from "./money";

/** Quita caracteres de control y espacios repetidos; recorta al largo máximo. */
export function cleanText(value, field) {
  return String(value ?? "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, TEXT_LIMITS[field] ?? 200);
}

/** Imagen opcional de la campaña: solo https:// (sin datos embebidos ni http). */
export function cleanImageUrl(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * Valida y normaliza los datos de una campaña nueva.
 * Devuelve { ok: true, value } o { ok: false, errors: { campo: "mensaje" } }.
 */
export function validateCampaignInput(input = {}) {
  const errors = {};
  const type = Object.values(CAMPAIGN_TYPES).includes(input.type) ? input.type : null;
  if (!type) errors.type = "Elige si la colecta es para una escuela o para un niño o niña.";

  const recipient = cleanText(input.recipient, "recipient");
  if (recipient.length < 2) {
    errors.recipient = type === CAMPAIGN_TYPES.CHILD ? "Escribe el nombre de pila o un apodo." : "Escribe el nombre de la escuela.";
  }
  const city = cleanText(input.city, "city");
  if (city.length < 2) errors.city = "Indica la ciudad o localidad.";
  const organizer = cleanText(input.organizer, "organizer");
  if (organizer.length < 2) errors.organizer = "Indica quién organiza la colecta (persona o institución).";

  let age = null;
  if (type === CAMPAIGN_TYPES.CHILD) {
    age = Number(input.age);
    if (!Number.isInteger(age) || age < 3 || age > 17) errors.age = "La edad debe estar entre 3 y 17 años.";
    if (!input.guardianConsent) errors.guardianConsent = "Hace falta el permiso de una persona adulta responsable.";
    // Privacidad: no se aceptan apellidos largos ni datos de contacto en el nombre
    if (/\d{5,}|@|https?:/i.test(`${recipient} ${input.description ?? ""} ${input.dream ?? ""}`)) {
      errors.recipient = "Por privacidad, no incluyas teléfonos, correos ni enlaces en la campaña de un niño o niña.";
    }
  }

  const modelId = TELESCOPE_MODELS.some((model) => model.id === input.modelId) || isCatalogModel(input.modelId) ? input.modelId : null;
  if (!modelId) errors.modelId = "Elige el modelo de telescopio.";
  const currency = CURRENCIES.some((item) => item.code === input.currency) ? input.currency : null;
  if (!currency) errors.currency = "Elige la moneda.";

  const goal = roundAmount(parseAmount(input.goal), currency ?? "ARS");
  if (!Number.isFinite(goal) || goal < AMOUNT_LIMITS.minGoal) errors.goal = "La meta debe ser un monto mayor que cero.";
  else if (goal > AMOUNT_LIMITS.maxGoal) errors.goal = "La meta es demasiado alta.";

  const imageUrl = cleanImageUrl(input.imageUrl);
  if (imageUrl === null) errors.imageUrl = "La imagen debe ser una dirección https:// válida (o dejarla vacía).";

  const title = cleanText(input.title, "title") || (type === CAMPAIGN_TYPES.CHILD ? `El primer telescopio de ${recipient}` : `Un telescopio para ${recipient}`);

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      type,
      title,
      recipient,
      city,
      organizer,
      age: type === CAMPAIGN_TYPES.CHILD ? age : null,
      dream: type === CAMPAIGN_TYPES.CHILD ? cleanText(input.dream, "dream") : "",
      description: cleanText(input.description, "description"),
      modelId,
      goal,
      currency,
      imageUrl: imageUrl || "",
      priceSource: currency === CATALOG_CURRENCY ? cleanPriceSource(input.priceSource, modelId) : null,
    },
  };
}

/** Valida un aporte confirmado/registrado contra su campaña. */
export function validateDonationInput(input = {}, campaign) {
  const errors = {};
  if (!campaign) return { ok: false, errors: { form: "La campaña ya no está disponible." } };
  const amount = roundAmount(parseAmount(input.amount), campaign.currency);
  if (!Number.isFinite(amount) || amount <= 0) errors.amount = "Ingresa un monto mayor que cero.";
  else if (amount > AMOUNT_LIMITS.maxDonation) errors.amount = "El monto es demasiado alto para un solo aporte.";
  const kind = Object.values(DONATION_KINDS).includes(input.kind) ? input.kind : DONATION_KINDS.REGISTERED;
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      amount,
      kind,
      donorName: cleanText(input.donorName, "donorName") || "Anónimo",
      message: cleanText(input.message, "message"),
    },
  };
}

/** Referencia de precio de tienda (opcional). Solo se guarda si corresponde al modelo elegido. */
export function cleanPriceSource(source, modelId) {
  if (!source || typeof source !== "object" || source.modelId !== modelId || !isCatalogModel(modelId)) return null;
  const price = Number(source.price);
  if (!Number.isFinite(price) || price <= 0 || price > AMOUNT_LIMITS.maxGoal) return null;
  const url = source.url ? cleanImageUrl(source.url) : "";
  const margin = PRICE_MARGINS.some((item) => item.value === source.margin) ? source.margin : 0;
  return {
    modelId,
    offerId: String(source.offerId ?? "").slice(0, 40),
    store: cleanText(source.store, "organizer").slice(0, 40),
    kind: String(source.kind ?? "").slice(0, 20),
    price: Math.round(price),
    currency: CATALOG_CURRENCY,
    url: url || "",
    seenAt: /^\d{4}-\d{2}-\d{2}/.test(String(source.seenAt)) ? String(source.seenAt).slice(0, 10) : "",
    margin,
  };
}
