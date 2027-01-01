import "server-only";

/**
 * Captures d'écran du site à analyser (facultatif : sans elles, l'analyse lit le texte de la page).
 *
 * Vercel ne fait pas tourner Chromium facilement : on passe par un service de captures
 * (ScreenshotOne, Urlbox, ApiFlash…). Configure SCREENSHOT_API_URL avec un modèle d'URL
 * contenant {url}, {width}, {height} et {full}. Exemple (ScreenshotOne) :
 * https://api.screenshotone.com/take?access_key=CLE&url={url}&viewport_width={width}&viewport_height={height}&full_page={full}&format=jpg&image_quality=80&block_cookie_banners=true&block_ads=true
 */

export type Capture = { label: string; mediaType: "image/jpeg" | "image/png" | "image/webp"; base64: string };

const SHOTS = [
  { label: "Mobile — premier écran (390 × 844)", width: 390, height: 844, full: false },
  { label: "Mobile — page entière", width: 390, height: 844, full: true },
  { label: "Ordinateur — premier écran (1440 × 900)", width: 1440, height: 900, full: false },
];

export async function captureSite(url: string): Promise<Capture[]> {
  const template = process.env.SCREENSHOT_API_URL;
  if (!template) throw new Error("SCREENSHOT_API_URL n'est pas configurée.");

  return Promise.all(
    SHOTS.map(async (s) => {
      const endpoint = template
        .replace("{url}", encodeURIComponent(url))
        .replace("{width}", String(s.width))
        .replace("{height}", String(s.height))
        .replace("{full}", String(s.full));
      const res = await fetch(endpoint, { signal: AbortSignal.timeout(45_000) });
      if (!res.ok) throw new Error(`Capture impossible (${s.label}) : HTTP ${res.status}`);
      const type = (res.headers.get("content-type") ?? "image/jpeg").split(";")[0];
      const mediaType = (["image/png", "image/webp"].includes(type) ? type : "image/jpeg") as Capture["mediaType"];
      const base64 = Buffer.from(await res.arrayBuffer()).toString("base64");
      return { label: s.label, mediaType, base64 };
    }),
  );
}
