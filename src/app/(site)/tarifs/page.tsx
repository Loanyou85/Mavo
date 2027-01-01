import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";

export const metadata = { robots: { index: false } };

/**
 * Plus de page de prix publique : le prix ne s'affiche qu'au paywall.
 * Connecté → fenêtre des offres ; sinon → création de compte.
 */
export default async function TarifsPage() {
  const user = await getUser();
  redirect(user ? "/app?offres=1" : "/connexion?inscription=1");
}
