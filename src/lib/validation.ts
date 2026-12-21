/** Utilitaires de validation partagés entre le navigateur et le serveur. */

/** Ajoute https:// si besoin et renvoie l'URL normalisée, ou null si elle n'est pas valide. */
export function normalizeUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw || raw.length > 500 || /\s/.test(raw)) return null;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withScheme);
    if (!["http:", "https:"].includes(u.protocol)) return null;
    const host = u.hostname;
    if (!host.includes(".") || host.startsWith(".") || host.endsWith(".")) return null;
    if (!/^[a-z0-9.-]+$/i.test(host) && !/^xn--/.test(host)) {
      // Domaines accentués : le navigateur les convertit déjà en punycode.
      return null;
    }
    const tld = host.split(".").pop() ?? "";
    if (tld.length < 2) return null;
    if (/^(localhost|127\.|10\.|192\.168\.|0\.)/.test(host)) return null;
    u.hash = "";
    return u.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export function isValidEmail(input: string): boolean {
  const v = input.trim();
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

/** Champ numérique facultatif : vide => null ; sinon entier positif (ou null si invalide). */
export function optionalInt(v: unknown, max = 100_000_000): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(/\s/g, "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return Math.round(n);
}

export function optionalAmount(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(/\s/g, "").replace("€", "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > 100_000_000) return null;
  return Math.round(n * 100) / 100;
}

export function displayHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
