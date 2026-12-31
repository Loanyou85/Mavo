import "server-only";
import { db } from "@/lib/supabase/admin";
import { supabaseAuth } from "@/lib/supabase/server";

/**
 * Ouvre une session Supabase pour une adresse e-mail déjà vérifiée (par Google),
 * sans passer par la configuration des fournisseurs de Supabase :
 * lien magique généré côté serveur puis vérifié aussitôt (les cookies de session sont posés).
 * Le compte est créé au besoin.
 */
export async function signInVerifiedEmail(email: string, meta: Record<string, string | undefined> = {}) {
  const clean = email.trim().toLowerCase();
  let { data, error } = await db().auth.admin.generateLink({ type: "magiclink", email: clean });
  if (error) {
    await db()
      .auth.admin.createUser({ email: clean, email_confirm: true, user_metadata: meta })
      .catch(() => null);
    ({ data, error } = await db().auth.admin.generateLink({ type: "magiclink", email: clean }));
  }
  const hashed = data?.properties?.hashed_token;
  if (error || !hashed) throw new Error(error?.message ?? "Lien de connexion introuvable");
  const supabase = await supabaseAuth();
  const { data: s, error: e2 } = await supabase.auth.verifyOtp({ token_hash: hashed, type: "magiclink" });
  if (e2 || !s.user) throw new Error(e2?.message ?? "Session impossible");
  return { id: s.user.id, email: clean };
}
