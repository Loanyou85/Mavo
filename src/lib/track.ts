"use client";

/**
 * Compteurs ANONYMES du tunnel de Maavo.
 * - Identifiant aléatoire par onglet (sessionStorage), effacé à la fermeture.
 * - Aucune donnée personnelle : ni e-mail, ni URL saisie, ni IP stockée.
 */

export type EventName =
  | "visite_accueil"
  | "audit_commence"
  | "audit_etape_validee"
  | "resultat_affiche"
  | "clic_offre_79"
  | "paiement_lance";

export type Attribution = {
  session_id: string;
  source: "tiktok" | "instagram" | "linkedin" | "direct" | "autre";
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referrer_host: string | null;
};

const SID_KEY = "mavo_sid";
const SRC_KEY = "mavo_src";

function randomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID().replace(/-/g, "");
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

function classify(utm: string | null, refHost: string | null, ua: string): Attribution["source"] {
  const s = `${utm ?? ""} ${refHost ?? ""}`.toLowerCase();
  if (/tiktok|musical_ly|bytedance/.test(s) || /musical_ly|BytedanceWebview|TikTok/i.test(ua)) return "tiktok";
  if (/instagram|\big\b/.test(s) || /Instagram/i.test(ua)) return "instagram";
  if (/linkedin|lnkd/.test(s) || /LinkedInApp/i.test(ua)) return "linkedin";
  if (!utm && !refHost) return "direct";
  return "autre";
}

export function getAttribution(): Attribution | null {
  if (typeof window === "undefined") return null;
  try {
    let sid = sessionStorage.getItem(SID_KEY);
    if (!sid) {
      sid = randomId();
      sessionStorage.setItem(SID_KEY, sid);
    }
    const stored = sessionStorage.getItem(SRC_KEY);
    if (stored) return { ...(JSON.parse(stored) as Omit<Attribution, "session_id">), session_id: sid };

    // Première page de la session : on mémorise la provenance (premier contact).
    const params = new URLSearchParams(window.location.search);
    const cut = (v: string | null) => (v ? v.slice(0, 100) : null);
    let referrerHost: string | null = null;
    try {
      if (document.referrer) {
        const host = new URL(document.referrer).hostname;
        if (host !== window.location.hostname) referrerHost = host.slice(0, 255);
      }
    } catch {}
    const utmSource = cut(params.get("utm_source"));
    const attrib = {
      source: classify(utmSource, referrerHost, navigator.userAgent),
      utm_source: utmSource,
      utm_medium: cut(params.get("utm_medium")),
      utm_campaign: cut(params.get("utm_campaign")),
      referrer_host: referrerHost,
    };
    sessionStorage.setItem(SRC_KEY, JSON.stringify(attrib));
    return { ...attrib, session_id: sid };
  } catch {
    return null;
  }
}

export function track(name: EventName, step?: number) {
  const a = getAttribution();
  if (!a) return;
  const body = JSON.stringify({ name, step: step ?? null, ...a });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
      return;
    }
  } catch {}
  fetch("/api/events", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(
    () => {},
  );
}

/** Évite de compter deux fois la même étape dans un onglet (rechargement, retour). */
export function trackOnce(name: EventName, step?: number) {
  if (typeof window === "undefined") return;
  const key = `mavo_ev_${name}_${step ?? ""}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {}
  track(name, step);
}
