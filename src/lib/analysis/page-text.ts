import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * Lit la page d'accueil du client et en extrait ce qu'un visiteur lit : titre, accroches,
 * boutons, textes, prix. Sert de base à l'analyse quand aucun service de captures n'est
 * configuré, et de complément aux captures sinon (Claude lit alors les textes exacts).
 *
 * Limite connue : les sites entièrement rendus en JavaScript (Lovable, Bolt, v0…) renvoient
 * un HTML presque vide. Dans ce cas `thin` vaut true et il faut des captures.
 */

export type PageText = {
  finalUrl: string;
  text: string;
  /** Moins de 200 caractères lisibles : site rendu côté navigateur, le texte seul ne suffit pas. */
  thin: boolean;
};

const MAX_BYTES = 2_000_000;
const MAX_CHARS = 40_000;

/** Refuse les adresses internes (protection SSRF : l'URL vient d'un visiteur). */
export function isPrivateAddress(ip: string): boolean {
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return isPrivateAddress(v.slice(7));
  if (isIP(v) === 4) {
    const [a, b] = v.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    );
  }
  return v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80");
}

export async function assertPublicHost(u: URL) {
  if (!["http:", "https:"].includes(u.protocol)) throw new Error("Protocole refusé.");
  if (u.port && !["80", "443"].includes(u.port)) throw new Error("Port refusé.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateAddress(a.address))) throw new Error("Adresse refusée.");
}

async function fetchHtml(startUrl: string): Promise<{ html: string; finalUrl: string }> {
  let current = new URL(startUrl);
  for (let hop = 0; hop < 5; hop++) {
    await assertPublicHost(current);
    const res = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; MaavoAudit/1.0)",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.6",
      },
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) throw new Error(`Redirection sans adresse (HTTP ${res.status}).`);
      current = new URL(loc, current);
      continue;
    }
    if (!res.ok) throw new Error(`La page répond HTTP ${res.status}.`);
    const type = res.headers.get("content-type") ?? "";
    if (!/html|xml/i.test(type)) throw new Error("Ce lien ne renvoie pas une page web.");

    const reader = res.body?.getReader();
    if (!reader) return { html: "", finalUrl: current.toString() };
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (size < MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.byteLength;
    }
    await reader.cancel().catch(() => {});
    return { html: Buffer.concat(chunks).toString("utf8"), finalUrl: current.toString() };
  }
  throw new Error("Trop de redirections.");
}

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", eacute: "é", egrave: "è", ecirc: "ê",
  agrave: "à", acirc: "â", ccedil: "ç", ocirc: "ô", ucirc: "û", ugrave: "ù", icirc: "î", euro: "€",
  rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", laquo: "«", raquo: "»", hellip: "…", mdash: "—", ndash: "–",
};

function decode(s: string): string {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

const clean = (s: string) => decode(s.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? decode(m[2] ?? m[3] ?? m[4] ?? "").trim() : null;
}

function meta(html: string, key: string): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const k = (attr(tag, "name") ?? attr(tag, "property") ?? "").toLowerCase();
    if (k === key) return attr(tag, "content");
  }
  return null;
}

function uniq(items: string[], max: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const it of items) {
    const k = it.toLowerCase();
    if (!it || it.length > 160 || seen.has(k)) continue;
    seen.add(k);
    out.push(it);
    if (out.length >= max) break;
  }
  return out;
}

export function extractPageText(rawHtml: string, finalUrl: string): PageText {
  const html = rawHtml
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template|iframe)\b[\s\S]*?<\/\1>/gi, " ");

  const title = clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const description = meta(html, "description") ?? meta(html, "og:description");
  const viewport = meta(html, "viewport");
  const lang = attr(html.match(/<html\b[^>]*>/i)?.[0] ?? "", "lang");

  const headings = [...html.matchAll(/<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => `${m[1].toUpperCase()} · ${clean(m[2])}`);
  const actions = [
    ...[...html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)].map((m) => clean(m[1])),
    ...[...html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => clean(m[1])),
  ];
  const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
  const alts = imgs.map((t) => attr(t, "alt") ?? "").filter(Boolean);

  const body = (html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html)
    .replace(/<\/(p|div|section|article|header|footer|li|h[1-6]|br|tr|nav|main|aside|button|a)>/gi, "$&\n")
    .replace(/<br\s*\/?>/gi, "\n");
  const visible = decode(body.replace(/<[^>]+>/g, " "))
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");

  const thin = visible.replace(/\s/g, "").length < 200;
  let text = [
    `Adresse finale : ${finalUrl}`,
    `Titre de l'onglet : ${title || "(aucun)"}`,
    `Description : ${description || "(aucune)"}`,
    `Langue déclarée : ${lang || "(aucune)"}`,
    `Balise viewport (mobile) : ${viewport || "ABSENTE"}`,
    `Images : ${imgs.length} (dont ${imgs.length - alts.length} sans texte alternatif)`,
    "",
    "## Titres dans l'ordre",
    ...(headings.length ? uniq(headings, 40) : ["(aucun)"]),
    "",
    "## Boutons et liens",
    ...(actions.length ? uniq(actions, 60) : ["(aucun)"]),
    "",
    "## Texte visible, dans l'ordre de la page",
    visible || "(vide)",
  ].join("\n");

  if (text.length > MAX_CHARS) text = `${text.slice(0, MAX_CHARS)}\n[… page coupée ici, le reste n'est pas transmis]`;
  return { finalUrl, text, thin };
}

export async function readPage(url: string): Promise<PageText> {
  const { html, finalUrl } = await fetchHtml(url);
  return extractPageText(html, finalUrl);
}
