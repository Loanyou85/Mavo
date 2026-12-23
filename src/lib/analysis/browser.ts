import "server-only";
import { isIP } from "node:net";
import chromium from "@sparticuz/chromium";
import puppeteer, { type Browser, type Page } from "puppeteer-core";
import { assertPublicHost, extractPageText, isPrivateAddress, type PageText } from "@/lib/analysis/page-text";
import type { Capture } from "@/lib/analysis/screenshots";

/**
 * Ouvre le site dans un vrai navigateur (Chromium sans écran), comme un visiteur sur téléphone.
 * Indispensable pour les sites construits en JavaScript (Lovable, Bolt, v0…) : sans navigateur,
 * leur HTML est presque vide. Renvoie le texte affiché et des captures mobile et ordinateur.
 *
 * En local : CHROMIUM_PATH=/chemin/vers/chromium (sinon le binaire de @sparticuz/chromium, prévu pour Vercel).
 */

const MOBILE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1 MaavoAudit/1.0";
const MAX_FULL_HEIGHT = 5000; // au-delà, la capture « page entière » est coupée (limite d'image de l'IA)

/** Bloque les requêtes vers le réseau interne (l'adresse vient d'un visiteur). */
function blockedRequest(raw: string): boolean {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return true;
  }
  if (u.protocol === "data:" || u.protocol === "blob:") return false;
  if (u.protocol !== "http:" && u.protocol !== "https:") return true;
  const host = u.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal") || host.endsWith(".local")) return true;
  return Boolean(isIP(host)) && isPrivateAddress(host);
}

async function settle(tab: Page, url: string) {
  try {
    await tab.goto(url, { waitUntil: "networkidle2", timeout: 25_000 });
  } catch {
    // Certains sites ne se calment jamais (chat, analytics) : on prend ce qui est affiché.
    await tab.goto(url, { waitUntil: "domcontentloaded", timeout: 20_000 }).catch(() => {});
  }
  // Laisse les animations d'apparition se terminer.
  await new Promise((r) => setTimeout(r, 1500));
}

async function shot(tab: Page, label: string, full: boolean): Promise<Capture> {
  let clip: { x: number; y: number; width: number; height: number } | undefined;
  if (full) {
    const { w, h } = await tab.evaluate(() => ({
      w: document.documentElement.clientWidth,
      h: Math.max(document.body?.scrollHeight ?? 0, document.documentElement.scrollHeight),
    }));
    clip = { x: 0, y: 0, width: w, height: Math.min(h, MAX_FULL_HEIGHT) };
  }
  const data = await tab.screenshot({ type: "jpeg", quality: 60, clip, captureBeyondViewport: full, encoding: "base64" });
  return { label, mediaType: "image/jpeg", base64: data as string };
}

export async function renderSite(url: string): Promise<{ page: PageText; captures: Capture[] }> {
  await assertPublicHost(new URL(url));

  const local = process.env.CHROMIUM_PATH;
  let browser: Browser | null = null;
  try {
    browser = await puppeteer.launch({
      executablePath: local || (await chromium.executablePath()),
      args: local ? ["--no-sandbox", "--disable-dev-shm-usage"] : chromium.args,
      headless: true,
      defaultViewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
    });
    const tab = await browser.newPage();
    await tab.setUserAgent(MOBILE_UA);
    await tab.setRequestInterception(true);
    tab.on("request", (req) => {
      if (blockedRequest(req.url())) req.abort().catch(() => {});
      else req.continue().catch(() => {});
    });

    await settle(tab, url);
    const finalUrl = tab.url();
    await assertPublicHost(new URL(finalUrl));

    const page = extractPageText(await tab.content(), finalUrl);
    const captures: Capture[] = [];
    captures.push(await shot(tab, "Mobile — premier écran (390 × 844)", false));
    captures.push(await shot(tab, "Mobile — page entière (coupée à 5000 px)", true));

    await tab.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await tab.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 800));
    captures.push(await shot(tab, "Ordinateur — premier écran (1440 × 900)", false));

    return { page, captures };
  } finally {
    await browser?.close().catch(() => {});
  }
}
