import { NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";

const NAMES = new Set([
  "visite_accueil",
  "audit_commence",
  "audit_etape_validee",
  "resultat_affiche",
  "clic_offre_79",
  "paiement_lance",
]);
const SOURCES = new Set(["tiktok", "instagram", "linkedin", "direct", "autre"]);

const str = (v: unknown, max: number) => (typeof v === "string" && v.length > 0 ? v.slice(0, max) : null);

/** Reçoit un compteur anonyme du tunnel. Aucune donnée personnelle n'est acceptée. */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const name = String(body.name ?? "");
  const sessionId = str(body.session_id, 64);
  if (!NAMES.has(name) || !sessionId || sessionId.length < 8 || !/^[a-z0-9]+$/i.test(sessionId)) {
    return new NextResponse(null, { status: 400 });
  }
  const step = name === "audit_etape_validee" ? Number(body.step) : null;
  if (step !== null && !(Number.isInteger(step) && step >= 1 && step <= 4)) {
    return new NextResponse(null, { status: 400 });
  }
  const source = SOURCES.has(String(body.source)) ? String(body.source) : "autre";

  try {
    await db().from("events").insert({
      name,
      step,
      session_id: sessionId,
      source,
      utm_source: str(body.utm_source, 100),
      utm_medium: str(body.utm_medium, 100),
      utm_campaign: str(body.utm_campaign, 100),
      referrer_host: str(body.referrer_host, 255),
    });
  } catch {
    // Le suivi ne doit jamais casser le parcours.
  }
  return new NextResponse(null, { status: 204 });
}
