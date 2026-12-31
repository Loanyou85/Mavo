import "server-only";

/** Nettoie un paramètre texte venu du navigateur. */
export function clean(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim().toLowerCase().replace(/[^a-z0-9._\-/àâçéèêëîïôûùüÿœ ]/g, "").slice(0, max);
  return s || null;
}

/** Hôte du site d'où vient le visiteur, sans maavo.io lui-même. */
export function refHostOf(ref: unknown): string | null {
  if (typeof ref !== "string" || !ref) return null;
  try {
    const h = new URL(ref).hostname.replace(/^www\./, "");
    if (/(^|\.)maavo\.io$/.test(h) || /vercel\.app$/.test(h) || h === "localhost") return null;
    return h.slice(0, 255);
  } catch {
    return null;
  }
}

/** Range une visite dans une source lisible : tiktok, instagram, google, direct… */
export function sourceOf(utm: string | null, ref: string | null): string {
  const s = `${utm ?? ""} ${ref ?? ""}`;
  if (/tiktok/.test(s)) return "tiktok";
  if (/instagram|^ig\b/.test(s)) return "instagram";
  if (/linkedin|lnkd/.test(s)) return "linkedin";
  if (/youtube|youtu\.be/.test(s)) return "youtube";
  if (/twitter|^x\b|t\.co\b|x\.com/.test(s)) return "x";
  if (/facebook|fb\.|messenger/.test(s)) return "facebook";
  if (/google/.test(s)) return "google";
  if (/bing|duckduckgo|ecosia|qwant|yahoo/.test(s)) return "autre moteur";
  if (/claude|chatgpt|openai|perplexity/.test(s)) return "ia";
  if (utm) return utm.slice(0, 40);
  if (ref) return ref.slice(0, 40);
  return "direct";
}

