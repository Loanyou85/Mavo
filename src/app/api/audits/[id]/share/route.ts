import { NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { auditAccess } from "@/lib/audit-access";

/** Rend le score public (ou de nouveau privé). Réservé au propriétaire du rapport. */
export async function POST(req: Request, ctx: RouteContext<"/api/audits/[id]/share">) {
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { public?: boolean; k?: string };

  const { data: audit } = await db().from("audits").select("id, access_token, email, is_public").eq("id", id).maybeSingle();
  if (!audit) return NextResponse.json({ error: "Rapport introuvable." }, { status: 404 });

  const access = await auditAccess(audit, body.k ?? null);
  if (access !== "proprietaire" && access !== "admin") {
    return NextResponse.json({ error: "Seul le propriétaire du rapport peut le partager." }, { status: 403 });
  }

  const makePublic = body.public !== false;
  await db().from("audits").update({ is_public: makePublic }).eq("id", id);
  return NextResponse.json({ is_public: makePublic });
}
