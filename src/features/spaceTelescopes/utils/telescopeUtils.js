/** Utilidades del módulo Telescopios Espaciales. */

/** Crea una fecha local a partir de "AAAA-MM-DD" (evita el desfase de zona horaria de new Date("AAAA-MM-DD")). */
export function parseIsoDate(iso) {
  if (typeof iso !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "24 de abril de 1990" */
export function formatLongDate(iso) {
  const date = parseIsoDate(iso);
  if (!date) return "Fecha no disponible";
  try {
    return new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" }).format(date);
  } catch {
    return iso;
  }
}

/** Tiempo en el espacio desde el lanzamiento, en texto. Ej.: "36 años", "3 meses", "12 días". */
export function getTimeInSpace(iso, now = new Date()) {
  const launch = parseIsoDate(iso);
  if (!launch || launch > now) return null;

  let months = (now.getFullYear() - launch.getFullYear()) * 12 + (now.getMonth() - launch.getMonth());
  if (now.getDate() < launch.getDate()) months -= 1;

  if (months >= 12) {
    const years = Math.floor(months / 12);
    return `${years} ${years === 1 ? "año" : "años"}`;
  }
  if (months >= 1) return `${months} ${months === 1 ? "mes" : "meses"}`;

  const days = Math.max(0, Math.floor((now - launch) / 86400000));
  return `${days} ${days === 1 ? "día" : "días"}`;
}

/** Solo acepta enlaces https:// bien formados. */
export function getSafeUrl(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** "6780 / 6551" → 1.035. Devuelve `fallback` si el valor no es válido. */
export function parseAspectRatio(value, fallback = 1) {
  if (typeof value === "number") return value > 0 ? value : fallback;
  const [width, height] = String(value ?? "").split("/").map((part) => Number(part.trim()));
  return width > 0 && height > 0 ? width / height : fallback;
}

/** Limita un número entre min y max. */
export function clamp(value, min, max) {
  const number = Number(value);
  if (Number.isNaN(number)) return min;
  return Math.min(max, Math.max(min, number));
}

export function findTelescope(telescopes, id) {
  return (Array.isArray(telescopes) ? telescopes : []).find((telescope) => telescope?.id === id) ?? null;
}
