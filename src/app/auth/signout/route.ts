import { NextResponse, type NextRequest } from "next/server";
import { supabaseAuth } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/env";

function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

async function signOut(next: string) {
  const supabase = await supabaseAuth();
  await supabase.auth.signOut();
  const target = next === "/" ? `${siteUrl}/` : `${siteUrl}/connexion?next=${encodeURIComponent(next)}`;
  return NextResponse.redirect(target, 303);
}

export async function POST(req: NextRequest) {
  return signOut(safeNext(req.nextUrl.searchParams.get("next")));
}

/** « Changer de compte » depuis l'écran d'autorisation : déconnexion puis retour à la connexion. */
export async function GET(req: NextRequest) {
  return signOut(safeNext(req.nextUrl.searchParams.get("next")));
}
