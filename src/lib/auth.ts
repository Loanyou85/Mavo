import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { supabaseAuth } from "@/lib/supabase/server";
import { adminEmails } from "@/lib/env";

export type SessionUser = { id: string; email: string };

/** Utilisateur connecté (vérifié auprès de Supabase Auth), ou null. */
export async function getUser(): Promise<SessionUser | null> {
  await connection(); // toujours rendu à la requête, jamais figé au build
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  try {
    const supabase = await supabaseAuth();
    const { data } = await supabase.auth.getUser();
    if (!data.user?.email) return null;
    return { id: data.user.id, email: data.user.email.toLowerCase() };
  } catch {
    return null;
  }
}

export async function requireUser(next = "/app"): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect(`/connexion?next=${encodeURIComponent(next)}`);
  return user;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminEmails().includes(email.toLowerCase());
}

/** Bloque l'accès à tout ce qui n'est pas l'e-mail défini dans ADMIN_EMAIL. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser("/admin");
  if (!isAdminEmail(user.email)) redirect("/app");
  return user;
}
