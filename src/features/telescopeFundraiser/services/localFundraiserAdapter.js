import { exampleCampaigns } from "../data/fundraiserCampaigns";

/**
 * Adaptador local: guarda campañas y donaciones en localStorage.
 * Misma interfaz que el adaptador de Firebase → el resto del módulo no sabe dónde se guardan.
 *
 * interfaz: { mode, subscribe(onState, onError) → unsubscribe, createCampaign(value) → id,
 *             addDonation(campaignId, value) → { campaign, donation }, removeCampaign(id), resetExamples() }
 */

export const STORAGE_KEY = "astroamigos.telescopeFundraiser.v1";
const MAX_RECENT = 30;

const hasStorage = () => {
  try {
    return typeof window !== "undefined" && Boolean(window.localStorage);
  } catch {
    return false;
  }
};

const newId = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Lee y valida lo guardado. Si está dañado devuelve { state: null, error }. */
function readStorage() {
  if (!hasStorage()) return { state: null, error: null };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: null, error: null };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.campaigns)) throw new Error("formato");
    const campaigns = parsed.campaigns.filter((item) => item && typeof item.id === "string" && Number(item.goal) > 0);
    return { state: { campaigns, removedExamples: Array.isArray(parsed.removedExamples) ? parsed.removedExamples : [] }, error: null };
  } catch {
    return { state: null, error: "Los datos guardados de las colectas estaban dañados; se cargaron los ejemplos de nuevo." };
  }
}

function writeStorage(state) {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    throw new Error(error?.name === "QuotaExceededError" ? "El navegador no tiene más espacio para guardar colectas." : "No se pudo guardar en este navegador.");
  }
}

function withExamples(state) {
  const base = state ?? { campaigns: [], removedExamples: [] };
  const present = new Set(base.campaigns.map((item) => item.id));
  const examples = exampleCampaigns.filter((item) => !present.has(item.id) && !base.removedExamples.includes(item.id));
  return { ...base, campaigns: [...base.campaigns, ...examples] };
}

export function createLocalFundraiserAdapter() {
  let state = null;
  const listeners = new Set();

  const emit = () => listeners.forEach((listener) => listener.onState(state.campaigns));
  const commit = (next) => {
    writeStorage(next); // si falla, lanza antes de cambiar el estado en memoria
    state = next;
    emit();
  };

  const load = () => {
    const { state: stored, error } = readStorage();
    state = withExamples(stored);
    return error;
  };

  const onStorage = (event) => {
    if (event.key !== STORAGE_KEY) return;
    load();
    emit();
  };

  return {
    mode: "local",

    subscribe(onState, onError) {
      const listener = { onState, onError };
      listeners.add(listener);
      if (listeners.size === 1 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
      // Asíncrono a propósito: la interfaz muestra "loading" igual que con un backend real.
      const timer = setTimeout(() => {
        const error = state ? null : load();
        onState(state.campaigns);
        if (error) onError?.(new Error(error), { recoverable: true });
      }, 0);
      return () => {
        clearTimeout(timer);
        listeners.delete(listener);
        if (!listeners.size && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
      };
    },

    async createCampaign(value) {
      if (!state) load();
      const campaign = {
        ...value,
        id: newId("colecta"),
        isExample: false,
        createdHere: true,
        raised: 0,
        donationsCount: 0,
        recentDonations: [],
        createdAt: new Date().toISOString(),
      };
      commit({ ...state, campaigns: [campaign, ...state.campaigns] });
      return campaign.id;
    },

    async addDonation(campaignId, value) {
      if (!state) load();
      const campaign = state.campaigns.find((item) => item.id === campaignId);
      if (!campaign) throw new Error("La campaña ya no existe.");
      const donation = { id: newId("aporte"), ...value, createdAt: new Date().toISOString() };
      const updated = {
        ...campaign,
        raised: Math.round((Number(campaign.raised || 0) + value.amount) * 100) / 100,
        donationsCount: (campaign.donationsCount || 0) + 1,
        recentDonations: [donation, ...(campaign.recentDonations ?? [])].slice(0, MAX_RECENT),
      };
      commit({ ...state, campaigns: state.campaigns.map((item) => (item.id === campaignId ? updated : item)) });
      return { campaign: updated, donation };
    },

    async removeCampaign(campaignId) {
      if (!state) load();
      const campaign = state.campaigns.find((item) => item.id === campaignId);
      if (!campaign) return;
      if (!campaign.createdHere && !campaign.isExample) throw new Error("Solo puedes quitar colectas creadas en este navegador.");
      commit({
        ...state,
        campaigns: state.campaigns.filter((item) => item.id !== campaignId),
        removedExamples: campaign.isExample ? [...state.removedExamples, campaignId] : state.removedExamples,
      });
    },

    async resetExamples() {
      if (!state) load();
      const custom = state.campaigns.filter((item) => !item.isExample);
      commit(withExamples({ campaigns: custom, removedExamples: [] }));
    },
  };
}
