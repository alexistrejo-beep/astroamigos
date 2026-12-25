/**
 * Catálogo de telescopios reales con PRECIOS DE REFERENCIA de tiendas argentinas.
 *
 * ⚠ Son precios vistos en publicaciones y fichas de cada tienda al relevarlos (ver PRICES_SEEN_AT).
 *   Cambian seguido (inflación, ofertas, cuotas, stock): sirven para fijar una meta realista,
 *   no son una cotización. Antes de comprar, siempre confirmar el precio final en la tienda.
 *
 * Para actualizarlos automáticamente, un backend puede publicar un JSON con el formato de
 * services/telescopePriceService.js (variable VITE_TELESCOPE_PRICES_URL). Las APIs de las
 * tiendas (p. ej. Mercado Libre) exigen credenciales, por eso no se consultan desde el navegador.
 */

export const PRICES_SEEN_AT = "2026-12-19";
export const CATALOG_CURRENCY = "ARS";

export const STORE_KINDS = Object.freeze({
  OFFICIAL: { id: "official", label: "Tienda oficial de la marca" },
  SPECIALIZED: { id: "specialized", label: "Tienda especializada" },
  RETAIL: { id: "retail", label: "Cadena de electro" },
  MARKETPLACE: { id: "marketplace", label: "Marketplace" },
  IMPORT: { id: "import", label: "Compra internacional" },
});

/** Márgenes opcionales sobre el precio para cubrir envío e imprevistos. */
export const PRICE_MARGINS = [
  { value: 0, label: "Precio exacto" },
  { value: 10, label: "+10 % envío e imprevistos" },
  { value: 20, label: "+20 % con accesorios (filtro lunar, ocular extra)" },
];

/** Rangos de presupuesto para filtrar el catálogo (en ARS). */
export const BUDGET_FILTERS = [
  { id: "all", label: "Todos", min: 0, max: Infinity },
  { id: "low", label: "Hasta $ 250 mil", min: 0, max: 250_000 },
  { id: "mid", label: "$ 250 mil a $ 1,5 M", min: 250_000, max: 1_500_000 },
  { id: "high", label: "Más de $ 1,5 M", min: 1_500_000, max: Infinity },
];

/**
 * Cada modelo: datos técnicos, `art` para la ilustración que se revela
 * (refractor | reflector | dobson) y `offers` con el precio visto en cada tienda.
 * `recommended: true` marca la oferta que se propone como meta (tienda confiable, producto nuevo).
 */
export const TELESCOPE_CATALOG = [
  {
    id: "cat-gadnic-300x70",
    brand: "Gadnic",
    name: "Telescopio Gadnic 300x70",
    art: "refractor",
    specs: { aperture: 70, focal: null, mount: "Trípode altazimutal" },
    level: "Económico · primer telescopio",
    uses: "Luna y paisajes; planetas brillantes como puntos con algo de detalle. Liviano para llevar a la escuela.",
    kids: "Un telescopio chiquito y liviano para empezar mirando la Luna.",
    offers: [
      { id: "fravega", store: "Frávega", kind: "retail", price: 89_592, url: "https://www.fravega.com/l/camaras-y-video-camaras/instrumentos-opticos/telescopios/", note: "Publicación vendida por Bidcom." },
      { id: "bidcom", store: "Bidcom", kind: "retail", price: 133_306, url: "https://www.bidcom.com.ar/telescopios/telescopio-reflector-gadnic-300x70-facil-de-montar-outlet", note: "Outlet, con 35 % de descuento.", recommended: true },
    ],
  },
  {
    id: "cat-gadnic-700x76",
    brand: "Gadnic",
    name: "Telescopio Gadnic 700x76",
    art: "refractor",
    specs: { aperture: 76, focal: 700, mount: "Trípode altazimutal" },
    level: "Económico · para la Luna y planetas",
    uses: "Cráteres lunares, fases de Venus y los satélites de Júpiter en noches claras.",
    kids: "Con este se ven los cráteres de la Luna y las lunitas de Júpiter.",
    offers: [
      { id: "bidcom", store: "Bidcom", kind: "retail", price: 145_999, url: "https://www.bidcom.com.ar/telescopios/telescopio-reflector-wildstec-700x76", recommended: true },
      { id: "gadnic", store: "Gadnic (tienda oficial)", kind: "official", price: 229_477, url: "https://www.gadnic.com.ar/instrumentos-opticos" },
    ],
  },
  {
    id: "cat-astromaster-70az",
    brand: "Celestron",
    name: "Celestron AstroMaster 70AZ",
    art: "refractor",
    specs: { aperture: 70, focal: 900, mount: "Altazimutal con trípode de acero" },
    level: "Para empezar · marca reconocida",
    uses: "Refractor de 70 mm muy usado en escuelas: Luna, Saturno y sus anillos, Júpiter y cúmulos brillantes. No necesita colimación.",
    kids: "Un telescopio con forma de tubo largo, fácil de usar, para ver los anillos de Saturno.",
    offers: [
      { id: "celestron-ar", store: "Celestron Argentina", kind: "official", price: 585_456, url: "https://www.celestron.ar/astromaster/", recommended: true },
      { id: "mercadolibre", store: "Mercado Libre", kind: "marketplace", price: 526_910, url: "https://listado.mercadolibre.com.ar/telescopio-celestron-astromaster-70az", note: "Publicación con 10 % de descuento; varía según el vendedor." },
    ],
  },
  {
    id: "cat-astromaster-130eq",
    brand: "Celestron",
    name: "Celestron AstroMaster 130EQ",
    art: "reflector",
    specs: { aperture: 130, focal: 650, mount: "Ecuatorial (EQ)" },
    level: "Intermedio · ideal para una escuela",
    uses: "Reflector de 130 mm: además de Luna y planetas, muestra nebulosas y cúmulos brillantes como Orión o las Pléyades.",
    kids: "Un telescopio con un espejo grande que junta mucha luz para ver nubes de estrellas.",
    offers: [
      { id: "tiendamia", store: "Tiendamia", kind: "import", price: 606_657, url: "https://tiendamia.com.ar/p/amz/b000mll6rs/celestron-telescopio-newtoniano-astromaster-130eq-reflector-manual-para", note: "Importado desde EE. UU.: revisar costos de envío e impuestos." },
      { id: "mercadolibre", store: "Mercado Libre", kind: "marketplace", price: 874_000, url: "https://listado.mercadolibre.com.ar/telescopio-celestron-astromaster-130-eq", note: "Publicaciones nuevas entre $ 874.000 y $ 1.300.000." },
      { id: "celestron-ar", store: "Celestron Argentina", kind: "official", price: 1_169_160, url: "https://www.celestron.ar/productos/telescopio-celestron-astromaster-130eq/", note: "Precio de la ficha del producto (3 cuotas sin interés).", recommended: true },
      { id: "rockstore", store: "The Rock Store", kind: "specialized", price: 1_990_499, url: "https://therockstore.com.ar/celestron-astromaster-130eq-130mm-f-5-reflector-telescope/", note: "Bajo pedido, llega en unos 24 días hábiles." },
    ],
  },
  {
    id: "cat-skywatcher-flextube-200p",
    brand: "Sky-Watcher",
    name: "Sky-Watcher Dobson 8\" Flextube 200P",
    art: "dobson",
    specs: { aperture: 203, focal: 1200, mount: "Dobson (base de madera)" },
    level: "Avanzado · club o escuela secundaria",
    uses: "Dobson de 8 pulgadas y tubo extensible: galaxias, nebulosas y cúmulos con muchísimo detalle. Ideal para noches de observación grupales.",
    kids: "Un telescopio gigante que se apoya en el piso: ¡con él se ven galaxias lejanas!",
    offers: [
      { id: "rockstore", store: "The Rock Store", kind: "specialized", price: 4_250_799, url: "https://therockstore.com.ar/marca/sky-watcher/", note: "Precio por transferencia; con tarjeta $ 5.706.599 en 6 cuotas. Bajo pedido.", recommended: true },
    ],
  },
];

/** Oferta propuesta como meta: la marcada como recomendada o la primera. */
export const recommendedOffer = (model) => model?.offers.find((offer) => offer.recommended) ?? model?.offers[0] ?? null;
/** Precio más bajo visto entre todas las tiendas. */
export const lowestPrice = (model) => Math.min(...(model?.offers ?? []).map((offer) => offer.price));
export const findCatalogModel = (modelId) => TELESCOPE_CATALOG.find((model) => model.id === modelId) ?? null;
export const isCatalogModel = (modelId) => TELESCOPE_CATALOG.some((model) => model.id === modelId);
/** Meta con margen opcional: precio exacto sin margen; con margen, redondeada a la centena. */
export const goalWithMargin = (price, margin = 0) => (margin > 0 ? Math.round((price * (1 + margin / 100)) / 100) * 100 : Math.round(price));
