import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { getProfile } from "@/lib/account";

/** L'onboarding attend ici que l'IA du client se connecte au connecteur. */
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ connected: false }, { status: 401 });
  const p = await getProfile(user.id);
  return NextResponse.json({ connected: Boolean(p?.connected_at) }, { headers: { "Cache-Control": "no-store" } });
}
