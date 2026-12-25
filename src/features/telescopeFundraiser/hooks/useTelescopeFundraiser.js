import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { CAMPAIGN_TYPES } from "../data/fundraiserCampaigns";
import {
  addDonation,
  clearFundraiserError,
  createCampaign as createCampaignInStore,
  getFundraiserSnapshot,
  removeCampaign,
  resetExamples,
  retryFundraiser,
  subscribeFundraiser,
} from "../services/fundraiserStore";
import { getPercent, isCompleted } from "../utils/progress";
import { validateCampaignInput, validateDonationInput } from "../utils/validation";

export const STATUS_FILTERS = [
  { id: "all", label: "Todas" },
  { id: "active", label: "En colecta" },
  { id: "completed", label: "Completadas" },
];

const normalize = (text) => String(text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Estado y acciones de las colectas de telescopios.
 * - status: "loading" | "ready" | "error"  (vacío = ready sin resultados → `isEmpty`)
 * - donate() / createCampaign() validan y devuelven { ok, errors?, ... } sin lanzar excepciones.
 */
export function useTelescopeFundraiser() {
  const store = useSyncExternalStore(subscribeFundraiser, getFundraiserSnapshot, getFundraiserSnapshot);

  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const campaigns = useMemo(() => {
    // Primero las que están en colecta (más avanzadas arriba), después las completadas.
    return [...store.campaigns].sort((a, b) => {
      const doneA = isCompleted(a);
      const doneB = isCompleted(b);
      if (doneA !== doneB) return doneA ? 1 : -1;
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });
  }, [store.campaigns]);

  const filtered = useMemo(() => {
    const needle = normalize(search.trim());
    return campaigns.filter((campaign) => {
      if (typeFilter !== "all" && campaign.type !== typeFilter) return false;
      if (statusFilter === "active" && isCompleted(campaign)) return false;
      if (statusFilter === "completed" && !isCompleted(campaign)) return false;
      if (!needle) return true;
      return normalize(`${campaign.title} ${campaign.recipient} ${campaign.city} ${campaign.organizer}`).includes(needle);
    });
  }, [campaigns, typeFilter, statusFilter, search]);

  const selected = useMemo(
    () => campaigns.find((campaign) => campaign.id === selectedId) ?? filtered.find((campaign) => !isCompleted(campaign)) ?? filtered[0] ?? null,
    [campaigns, filtered, selectedId],
  );

  const totals = useMemo(() => {
    const raisedByCurrency = {};
    for (const campaign of campaigns) raisedByCurrency[campaign.currency] = (raisedByCurrency[campaign.currency] ?? 0) + (Number(campaign.raised) || 0);
    return {
      campaigns: campaigns.length,
      completed: campaigns.filter(isCompleted).length,
      schools: campaigns.filter((campaign) => campaign.type === CAMPAIGN_TYPES.SCHOOL).length,
      children: campaigns.filter((campaign) => campaign.type === CAMPAIGN_TYPES.CHILD).length,
      raisedByCurrency,
    };
  }, [campaigns]);

  /** Registra un aporte. Devuelve { ok, errors } o { ok: true, before, after, completedNow }. */
  const donate = useCallback(async (campaignId, input) => {
    const campaign = store.campaigns.find((item) => item.id === campaignId);
    const check = validateDonationInput(input, campaign);
    if (!check.ok) return check;
    if (isCompleted(campaign)) {
      return { ok: false, errors: { form: "Esta colecta ya alcanzó su meta. ¡Gracias por querer ayudar!" } };
    }
    try {
      // Fija la colecta: si era la elegida por defecto, no debe "saltar" a otra al completarse
      setSelectedId(campaignId);
      const before = getPercent(campaign.raised, campaign.goal);
      const { campaign: updated } = await addDonation(campaignId, check.value);
      const after = getPercent(updated.raised, updated.goal);
      return { ok: true, before, after, completedNow: before < 100 && after >= 100, amount: check.value.amount };
    } catch (error) {
      return { ok: false, errors: { form: error?.message ?? "No se pudo registrar el aporte." } };
    }
  }, [store.campaigns]);

  /** Crea una colecta. Devuelve { ok, errors } o { ok: true, id } y la deja seleccionada. */
  const createCampaign = useCallback(async (input) => {
    const check = validateCampaignInput(input);
    if (!check.ok) return check;
    try {
      const id = await createCampaignInStore(check.value);
      setSelectedId(id);
      setTypeFilter("all");
      setStatusFilter("all");
      setSearch("");
      return { ok: true, id };
    } catch (error) {
      return { ok: false, errors: { form: error?.message ?? "No se pudo crear la colecta." } };
    }
  }, []);

  const remove = useCallback(async (campaignId) => {
    try {
      await removeCampaign(campaignId);
      setSelectedId((current) => (current === campaignId ? null : current));
      return { ok: true };
    } catch (error) {
      return { ok: false, errors: { form: error?.message ?? "No se pudo quitar la colecta." } };
    }
  }, []);

  return {
    status: store.status,
    error: store.error,
    mode: store.mode,
    syncNotice: store.syncNotice,
    campaigns,
    filtered,
    isEmpty: store.status === "ready" && campaigns.length === 0,
    selected,
    select: setSelectedId,
    filters: { type: typeFilter, status: statusFilter, search },
    setTypeFilter,
    setStatusFilter,
    setSearch,
    totals,
    donate,
    createCampaign,
    remove,
    resetExamples,
    retry: retryFundraiser,
    clearError: clearFundraiserError,
  };
}
