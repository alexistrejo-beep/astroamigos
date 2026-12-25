import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { firestore } from "../../gallery/services/firebaseConfig";

/**
 * Adaptador Firestore (opcional). Misma interfaz que el adaptador local.
 *
 * Estructura:
 *   telescope_fundraisers/{campaignId}  → campaña + raised + donationsCount + recentDonations (últimas 30)
 *   telescope_fundraisers/{campaignId}/donations/{donationId} → registro completo de cada aporte
 *
 * Cada aporte se guarda dentro de una transacción: el total recaudado nunca se pisa aunque
 * dos personas donen al mismo tiempo. Las reglas de Firestore deben permitir estas escrituras.
 */

const COLLECTION = "telescope_fundraisers";
const MAX_RECENT = 30;

const toIso = (value) => (typeof value?.toDate === "function" ? value.toDate().toISOString() : value ?? new Date().toISOString());

function fromDoc(snapshot) {
  const data = snapshot.data();
  return {
    ...data,
    id: snapshot.id,
    isExample: false,
    createdHere: false,
    createdAt: toIso(data.createdAt),
    recentDonations: (data.recentDonations ?? []).map((donation) => ({ ...donation, createdAt: toIso(donation.createdAt) })),
  };
}

export function createFirebaseFundraiserAdapter() {
  if (!firestore) throw new Error("Firebase no está configurado (faltan variables VITE_FIREBASE_*).");
  const campaignsRef = collection(firestore, COLLECTION);

  return {
    mode: "firebase",

    subscribe(onState, onError) {
      const q = query(campaignsRef, orderBy("createdAt", "desc"), limit(200));
      return onSnapshot(
        q,
        (snapshot) => onState(snapshot.docs.map(fromDoc)),
        (error) => onError?.(new Error(`No se pudo leer las colectas compartidas: ${error.message}`), { recoverable: false }),
      );
    },

    async createCampaign(value) {
      const ref = doc(campaignsRef);
      await setDoc(ref, { ...value, raised: 0, donationsCount: 0, recentDonations: [], createdAt: serverTimestamp() });
      return ref.id;
    },

    async addDonation(campaignId, value) {
      const campaignRef = doc(firestore, COLLECTION, campaignId);
      const donationRef = doc(collection(campaignRef, "donations"));
      const createdAt = new Date().toISOString();
      const donation = { id: donationRef.id, ...value, createdAt };
      const updated = await runTransaction(firestore, async (tx) => {
        const snap = await tx.get(campaignRef);
        if (!snap.exists()) throw new Error("La campaña ya no existe.");
        const data = snap.data();
        const next = {
          raised: Math.round((Number(data.raised || 0) + value.amount) * 100) / 100,
          donationsCount: (data.donationsCount || 0) + 1,
          recentDonations: [donation, ...(data.recentDonations ?? [])].slice(0, MAX_RECENT),
        };
        tx.update(campaignRef, next);
        tx.set(donationRef, { ...value, createdAt: serverTimestamp() });
        return { ...data, ...next, id: campaignId };
      });
      return { campaign: updated, donation };
    },

    async removeCampaign(campaignId) {
      await deleteDoc(doc(firestore, COLLECTION, campaignId));
    },

    async resetExamples() {
      /* En modo compartido no hay campañas de ejemplo. */
    },
  };
}
