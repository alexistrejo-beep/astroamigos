import { OFFICIAL_IMAGE_DOMAINS } from "../data/hubbleWebbProgressionData";

const IMAGE_EXTENSION = /\.(jpe?g|png|webp|avif|gif|tiff?)$/i;

/** Dominio oficial: coincide exacto o es un subdominio (cdn.esawebb.org, assets.science.nasa.gov…). */
export function isOfficialHost(hostname, domains = OFFICIAL_IMAGE_DOMAINS) {
  const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
  return domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

/**
 * Valida una URL escrita a mano para el lado Hubble o James Webb.
 * Devuelve { ok: true, url } o { ok: false, error } con un mensaje claro en español.
 */
export function validateOfficialImageUrl(value, domains = OFFICIAL_IMAGE_DOMAINS) {
  const raw = String(value ?? "").trim();
  if (!raw) return { ok: false, error: "Escribe o pega la dirección de una imagen." };
  let url;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false, error: "No parece una dirección válida. Debe empezar con https://" };
  }
  if (url.protocol !== "https:") return { ok: false, error: "Solo se aceptan direcciones seguras (https://)." };
  if (url.username || url.password) return { ok: false, error: "La dirección no puede incluir usuario o contraseña." };
  if (!isOfficialHost(url.hostname, domains)) {
    return { ok: false, error: `«${url.hostname}» no es un sitio oficial. Usa imágenes de NASA, ESA o STScI (${domains.slice(0, 4).join(", ")}…).` };
  }
  if (!IMAGE_EXTENSION.test(url.pathname) && !/\/(image|images|archives|media)\//i.test(url.pathname)) {
    return { ok: false, error: "La dirección debe apuntar a un archivo de imagen (.jpg, .png, .webp…), no a una página." };
  }
  return { ok: true, url: url.href };
}

/** Fuente de imagen segura para mostrar: oficial https o archivo local de la sesión (blob:). */
export function isDisplayableSource(src, domains = OFFICIAL_IMAGE_DOMAINS) {
  if (typeof src !== "string" || !src) return false;
  if (src.startsWith("blob:")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && isOfficialHost(url.hostname, domains);
  } catch {
    return false;
  }
}

/**
 * Convierte la alineación de un objeto (en píxeles de la foto de Hubble) en estilos CSS en %,
 * relativos al marco visible. Devuelve null si no hay alineación.
 */
export function alignedStyles(align) {
  if (!align?.base || !align?.frame || !align?.webb) return null;
  const [baseW, baseH] = align.base;
  const [fx, fy, fw, fh] = align.frame;
  const pct = (value, total) => `${(value / total) * 100}%`;
  return {
    ratio: fw / fh,
    hubble: { left: pct(-fx, fw), top: pct(-fy, fh), width: pct(baseW, fw), height: pct(baseH, fh) },
    webb: {
      left: pct(align.webb.x - fx, fw),
      top: pct(align.webb.y - fy, fh),
      width: pct(align.webb.w, fw),
      height: pct(align.webb.h, fh),
      transform: align.webb.rotate ? `rotate(${align.webb.rotate}deg)` : undefined,
    },
  };
}
