function safeHttpsUrl(value) {
  if (typeof value !== "string") return "";
  const raw = value.trim();
  if (!raw.startsWith("https://")) return "";
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && url.hostname && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

export function getMercadoPagoUrl(campaignUrl = "") {
  const campaignLink = safeHttpsUrl(campaignUrl);
  if (campaignLink) return campaignLink;

  const envLink = safeHttpsUrl(import.meta.env.VITE_MERCADO_PAGO_LINK);
  if (envLink) return envLink;

  const alias = String(import.meta.env.VITE_MERCADO_PAGO_ALIAS ?? "").trim();
  if (!alias || !/^[a-z0-9._-]+$/i.test(alias)) return "";
  return `https://link.mercadopago.com.ar/${encodeURIComponent(alias)}`;
}

export function mercadoPagoIsConfigured(campaignUrl = "") {
  return Boolean(getMercadoPagoUrl(campaignUrl));
}
