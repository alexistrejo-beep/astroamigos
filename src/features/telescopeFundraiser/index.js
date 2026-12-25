// Colectas de Telescopios para Escuelas y Niños — API pública del módulo
export { default as FundraiserPage } from "./pages/FundraiserPage/FundraiserPage";
export { default as TelescopeProgressReveal } from "./components/TelescopeProgressReveal/TelescopeProgressReveal";
export { default as TelescopeArt } from "./components/TelescopeArt/TelescopeArt";
export { default as FundraiserProgressBar } from "./components/FundraiserProgressBar/FundraiserProgressBar";
export { default as DonationBox } from "./components/DonationBox/DonationBox";
export { default as DonationList } from "./components/DonationList/DonationList";
export { default as MercadoPagoDonation } from "./components/MercadoPagoDonation/MercadoPagoDonation";
export { default as DedicationWall } from "./components/DedicationWall/DedicationWall";
export { default as FundraiserErrorBoundary } from "./components/FundraiserErrorBoundary/FundraiserErrorBoundary";
export { default as CampaignCard } from "./components/CampaignCard/CampaignCard";
export { default as CampaignDetail } from "./components/CampaignDetail/CampaignDetail";
export { default as CampaignFilters } from "./components/CampaignFilters/CampaignFilters";
export { default as CreateCampaignModal } from "./components/CreateCampaignModal/CreateCampaignModal";
export { default as FundraiserStatus } from "./components/FundraiserStatus/FundraiserStatus";
export { default as TelescopeModelPicker, buildPriceSelection } from "./components/TelescopeModelPicker/TelescopeModelPicker";
export { default as PriceReference } from "./components/PriceReference/PriceReference";

export { useTelescopeFundraiser, STATUS_FILTERS } from "./hooks/useTelescopeFundraiser";
export { useAnimatedNumber } from "./hooks/useAnimatedNumber";
export { useTelescopeCatalog } from "./hooks/useTelescopeCatalog";
export { useDedications } from "./hooks/useDedications";

export {
  TELESCOPE_CATALOG,
  PRICES_SEEN_AT,
  BUDGET_FILTERS,
  PRICE_MARGINS,
  STORE_KINDS,
  findCatalogModel,
  recommendedOffer,
  lowestPrice,
  goalWithMargin,
} from "./data/telescopeCatalog";
export { loadTelescopePrices, mergeLivePrices, hasLivePrices } from "./services/telescopePriceService";
export { getMercadoPagoUrl, mercadoPagoIsConfigured } from "./services/mercadoPagoConfig";
export { DEDICATION_STORAGE_KEY, MAX_DEDICATION_LENGTH, sanitizeDedication } from "./services/dedicationMessages";

export {
  CAMPAIGN_TYPES,
  CAMPAIGN_TYPE_OPTIONS,
  DONATION_KINDS,
  TELESCOPE_MODELS,
  CURRENCIES,
  REVEAL_STAGES,
  TEXT_LIMITS,
  AMOUNT_LIMITS,
  exampleCampaigns,
} from "./data/fundraiserCampaigns";

export {
  subscribeFundraiser,
  getFundraiserSnapshot,
  createCampaign,
  addDonation,
  removeCampaign,
  resetExamples,
  retryFundraiser,
} from "./services/fundraiserStore";

export { formatMoney, parseAmount } from "./utils/money";
export { getPercent, getRevealStage, isCompleted } from "./utils/progress";
export { validateCampaignInput, validateDonationInput } from "./utils/validation";
