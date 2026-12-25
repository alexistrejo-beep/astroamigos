import { computeSkyNow } from "../utils/skyNowEngine";

export async function getRightNowSnapshot({ now = new Date(), location, hemisphere, signal }) {
  await new Promise((resolve, reject) => {
    const timer = window.setTimeout(resolve, 120);
    signal?.addEventListener("abort", () => { window.clearTimeout(timer); reject(new DOMException("Actualización cancelada", "AbortError")); }, { once: true });
  });
  if (signal?.aborted) throw new DOMException("Actualización cancelada", "AbortError");
  if (!location) throw new Error("Seleccioná una ubicación.");
  const hour = new Intl.DateTimeFormat("en-US", {
    timeZone: location.timeZone,
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now).find((part) => part.type === "hour")?.value;
  const h = Number(hour ?? 0);

  let skyObjects;
  if (h >= 8 && h < 17) skyObjects = ["Sol", "Venus o Mercurio sólo si están cerca de elongación (confirmar efemérides)", "estrellas diurnas no visibles"];
  else if ((h >= 5 && h < 8) || (h >= 17 && h < 20)) skyObjects = ["horizonte despejado", "planetas brillantes si están sobre el horizonte", "objetos brillantes con buen contraste"];
  else skyObjects = hemisphere === "Sur"
    ? ["Crux y Centaurus", "Júpiter o Saturno según temporada", "estrellas brillantes"]
    : ["estrellas circumpolares", "Júpiter o Saturno según temporada", "constelaciones principales"];

  // Cálculo real con efemérides (altura del Sol, ventana oscura, objetos sobre el horizonte).
  // Si falla, el panel conserva la orientación aproximada de abajo.
  let sky = null;
  let skyError = "";
  try { sky = computeSkyNow({ date: now, location }); }
  catch (error) { skyError = error?.message || "No se pudo calcular el cielo con efemérides."; }

  return {
    sky,
    skyError,
    computedAt: now.toISOString(),
    skyObjects,
    planets: h >= 20 || h < 5 ? "Júpiter, Venus y Saturno pueden ser visibles según su elongación y temporada." :
      h >= 17 ? "Planetas en el oeste o este según posición estacional; confirmar altitud." :
        "Durante el día sólo planetas muy brillantes podrían ser visibles; la luz solar y el horizonte limitan la observación.",
    conditions: {
      cloudCover: "Estimación no disponible",
      seeing: "Consultar mapa local",
      transparency: "Consultar mapa local",
      bortle: "Evalúa el cielo a simple vista y confirma con un mapa Bortle",
    },
  };
}
