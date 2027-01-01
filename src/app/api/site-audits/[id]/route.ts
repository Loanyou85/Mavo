import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { getAudit } from "@/lib/connector";

/** État d'un audit (la page du rapport se recharge quand il est terminé). */
export async function GET(_req: Request, ctx: RouteContext<"/api/site-audits/[id]">) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Non connecté." }, { status: 401 });
  const { id } = await ctx.params;
  const a = await getAudit(user.id, id);
  if (!a) return NextResponse.json({ error: "Introuvable." }, { status: 404 });
  return NextResponse.json({ status: a.status }, { headers: { "Cache-Control": "no-store" } });
}
