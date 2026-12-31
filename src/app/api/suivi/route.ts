import { NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { clean, refHostOf, sourceOf } from "@/lib/suivi";

/**
 * Compteur de visites anonyme : une ligne par page vue.
 * Aucune IP, aucun e-mail, aucun cookie. Les robots sont ignorés.
 */
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom|uptime|curl|wget|python|node-fetch|axios|vercel/i;
const SKIP = /^\/(admin|api|mcp|oauth|auth|_next)(\/|$)/;

export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return new NextResponse(null, { status: 204 });

  const sid = typeof body.sid === "string" && /^[a-z0-9]{8,64}$/i.test(body.sid) ? body.sid : null;
  const rawPath = typeof body.path === "string" ? body.path.split(/[?#]/)[0] : "";
  if (!sid || !rawPath.startsWith("/") || SKIP.test(rawPath)) return new NextResponse(null, { status: 204 });
  const path = rawPath.replace(/[^a-zA-Z0-9\-_/]/g, "").slice(0, 200) || "/";

  const refHost = refHostOf(body.ref);
  const utmSource = clean(body.utm_source, 60);
  const utmCampaign = clean(body.utm_campaign, 100);

  await db()
    .from("page_views")
    .insert({
      session_id: sid,
      path,
      source: sourceOf(utmSource, refHost),
      referrer_host: refHost,
      utm_campaign: utmCampaign,
      device: /mobi|android|iphone|ipad/i.test(ua) ? "mobile" : "ordi",
    })
    .then(({ error }) => {
      if (error) console.error("Suivi", error.message);
    });

  // Durée de conservation : 13 mois (purge de temps en temps).
  if (Math.random() < 0.01) {
    const limite = new Date(Date.now() - 395 * 86_400_000).toISOString();
    await db().from("page_views").delete().lt("created_at", limite).then(() => {});
  }

  return new NextResponse(null, { status: 204 });
}
