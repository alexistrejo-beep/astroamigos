export function isSafeHttpsUrl(value) {
  if (typeof value !== "string" || !value.trim().startsWith("https://")) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export function safeHttpsUrl(value) {
  return isSafeHttpsUrl(value) ? value.trim() : null;
}
