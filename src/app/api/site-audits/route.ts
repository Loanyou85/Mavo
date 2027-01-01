import { after, NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { getAccount } from "@/lib/account";
import { startAudit } from "@/lib/connector";

export const maxDuration = 300;

/** Lance un audit depuis le tableau de bord (même règles que le connecteur). */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Connecte-toi d'abord." }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { url?: string; competitor?: boolean };
  const account = await getAccount(user.id, user.email);
  const r = await startAudit(account, { url: body.url ?? null, competitor: body.competitor === true });
  if (!r.ok) {
    if (r.upgrade) return NextResponse.json({ error: "Mets ton forfait à niveau pour lancer d'autres audits.", offres: true }, { status: 402 });
    return NextResponse.json({ error: r.text }, { status: 400 });
  }
  if (r.run) after(r.run);
  return NextResponse.json({ id: r.id });
}
