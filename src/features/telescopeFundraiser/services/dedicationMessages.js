export const DEDICATION_STORAGE_KEY = "astroamigos.telescopeFundraiser.dedications.v1";
export const MAX_DEDICATION_LENGTH = 220;

const clean = (value, limit) => String(value ?? "")
  .replace(/[\u0000-\u001F\u007F]/g, " ")
  .replace(/<[^>]*>/g, "")
  .replace(/\s+/g, " ")
  .trim()
  .slice(0, limit);

export function sanitizeDedication(input = {}) {
  return {
    recipient: clean(input.recipient, 80),
    relationship: clean(input.relationship, 60),
    donorName: clean(input.donorName, 40) || "Anónimo",
    message: clean(input.message, MAX_DEDICATION_LENGTH),
  };
}

function valid(item) {
  return item && typeof item.id === "string" && typeof item.recipient === "string"
    && typeof item.relationship === "string" && typeof item.donorName === "string"
    && typeof item.message === "string";
}

export function readDedications() {
  try {
    const raw = window.localStorage.getItem(DEDICATION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(valid).map((item) => ({
      id: String(item.id).slice(0, 100),
      campaignId: typeof item.campaignId === "string" ? item.campaignId : "",
      createdAt: typeof item.createdAt === "string" ? item.createdAt : "",
      ...sanitizeDedication(item),
    })) : [];
  } catch {
    return [];
  }
}

export function writeDedications(messages) {
  try {
    window.localStorage.setItem(DEDICATION_STORAGE_KEY, JSON.stringify(messages));
    return { ok: true };
  } catch {
    return { ok: false, error: "No se pudo guardar el mensaje en este navegador." };
  }
}

export function createDedication(input) {
  const cleanInput = sanitizeDedication(input);
  if (cleanInput.recipient.length < 2) return { ok: false, error: "Indica para quién es el mensaje." };
  if (!cleanInput.relationship) return { ok: false, error: "Indica el vínculo o parentesco." };
  if (cleanInput.message.length < 2) return { ok: false, error: "Escribe un mensajecito." };
  return {
    ok: true,
    message: {
      id: `ded-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      ...cleanInput,
      createdAt: new Date().toISOString(),
    },
  };
}
