import { NextResponse } from "next/server";
import { renderSite } from "@/lib/analysis/browser";

export const maxDuration = 120;

// TEMPORAIRE : vérifie que Chromium tourne sur Vercel. Aperçus uniquement.
export async function GET(req: Request) {
  if (process.env.VERCEL_ENV !== "preview") return new NextResponse("Not found", { status: 404 });
  const url = new URL(req.url).searchParams.get("url") ?? "https://hormyx.io";
  const t = Date.now();
  try {
    const r = await renderSite(url);
    return NextResponse.json({
      ok: true,
      ms: Date.now() - t,
      thin: r.page.thin,
      textLen: r.page.text.length,
      debut: r.page.text.slice(0, 600),
      captures: r.captures.map((c) => ({ label: c.label, ko: Math.round(c.base64.length / 1365) })),
    });
  } catch (e) {
    return NextResponse.json({ ok: false, ms: Date.now() - t, error: (e as Error).message, stack: (e as Error).stack?.slice(0, 1500) });
  }
}
