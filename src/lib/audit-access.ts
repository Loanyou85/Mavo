import "server-only";
import { cookies } from "next/headers";
import { getUser, isAdminEmail } from "@/lib/auth";
import type { Audit } from "@/lib/types";

export const auditCookieName = (id: string) => `mavo_a_${id.replace(/-/g, "")}`;

export type AuditAccess = "proprietaire" | "admin" | "public" | null;

/**
 * Qui peut voir un audit :
 * - le propriétaire (cookie posé à la création, lien ?k= reçu par e-mail, ou compte connecté avec le même e-mail),
 * - l'admin,
 * - tout le monde, uniquement si le propriétaire a cliqué sur « Partager mon score ».
 */
export async function auditAccess(audit: Pick<Audit, "id" | "access_token" | "email" | "is_public">, key?: string | null): Promise<AuditAccess> {
  const jar = await cookies();
  const cookieToken = jar.get(auditCookieName(audit.id))?.value;
  if ((key && safeEqual(key, audit.access_token)) || (cookieToken && safeEqual(cookieToken, audit.access_token))) {
    return "proprietaire";
  }
  const user = await getUser();
  if (user && user.email === audit.email.toLowerCase()) return "proprietaire";
  if (user && isAdminEmail(user.email)) return "admin";
  if (audit.is_public) return "public";
  return null;
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
