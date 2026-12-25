import { isFirebaseConfigured } from "../../gallery/services/firebaseConfig";
import { createFirebaseFundraiserAdapter } from "./firebaseFundraiserAdapter";
import { createLocalFundraiserAdapter } from "./localFundraiserAdapter";

/**
 * Almacén único de colectas (patrón store externo para useSyncExternalStore).
 *
 * Por defecto guarda en localStorage. Para compartir las colectas entre todas las personas:
 *   1. Configura Firebase (variables VITE_FIREBASE_* del archivo .env).
 *   2. Agrega VITE_FUNDRAISER_SYNC=firebase al .env y reinicia el servidor.
 * Para otro backend, crea un adaptador con la misma interfaz que localFundraiserAdapter.js.
 */

const wantsFirebase = import.meta.env.VITE_FUNDRAISER_SYNC === "firebase";

function pickAdapter() {
  if (wantsFirebase && isFirebaseConfigured) {
    try {
      return createFirebaseFundraiserAdapter();
    } catch {
      /* sigue en modo local */
    }
  }
  return createLocalFundraiserAdapter();
}

const adapter = pickAdapter();

let snapshot = {
  status: "loading", // loading | ready | error
  campaigns: [],
  error: "",
  mode: adapter.mode,
  syncNotice: wantsFirebase && adapter.mode !== "firebase" ? "Se pidió sincronizar con Firebase, pero no está configurado: las colectas se guardan en este navegador." : "",
};
const listeners = new Set();
let unsubscribe = null;

const emit = () => listeners.forEach((listener) => listener());
const set = (patch) => {
  snapshot = { ...snapshot, ...patch };
  emit();
};

function start() {
  if (unsubscribe) return;
  unsubscribe = adapter.subscribe(
    (campaigns) => set({ campaigns, status: "ready" }),
    (error, { recoverable } = {}) => set(recoverable ? { error: error.message } : { status: snapshot.campaigns.length ? "ready" : "error", error: error.message }),
  );
}

export function subscribeFundraiser(listener) {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
    if (!listeners.size && unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
  };
}

export const getFundraiserSnapshot = () => snapshot;

export const createCampaign = (value) => adapter.createCampaign(value);
export const addDonation = (campaignId, value) => adapter.addDonation(campaignId, value);
export const removeCampaign = (campaignId) => adapter.removeCampaign(campaignId);
export const resetExamples = () => adapter.resetExamples();
export const clearFundraiserError = () => snapshot.error && set({ error: "" });

/** Reintenta la conexión (útil tras un error de red con Firebase). */
export function retryFundraiser() {
  if (unsubscribe) unsubscribe();
  unsubscribe = null;
  set({ status: "loading", error: "" });
  if (listeners.size) start();
}
