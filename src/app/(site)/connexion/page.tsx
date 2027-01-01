import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { GoogleButton } from "@/components/GoogleButton";
import { Logo } from "@/components/Logo";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Connexion", robots: { index: false, follow: false } };

const ERREURS: Record<string, string> = {
  lien: "Ce lien a expiré ou a déjà servi. Demande un nouveau code.",
  google: "La connexion avec Google n'a pas abouti. Réessaie, ou continue avec ton e-mail.",
  "google-annule": "Connexion Google annulée.",
};

export default async function ConnexionPage(props: PageProps<"/connexion">) {
  const sp = await props.searchParams;
  const rawNext = typeof sp.next === "string" ? sp.next : "/app";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/app";
  const user = await getUser();
  if (user) redirect(next);
  const signup = sp.inscription === "1";
  const erreur = typeof sp.erreur === "string" ? ERREURS[sp.erreur] : undefined;

  return (
    <section className="glow-top -mt-16 pt-16 sm:-mt-20 sm:pt-20">
      <div className="container-page flex justify-center pt-8 pb-24 sm:pt-12">
        <div className="card w-full max-w-md p-7 sm:p-9">
          <div className="text-center">
            <Logo size={28} />
            <h1 className="title-md mt-6">{signup ? "Crée ton compte Maavo" : "Content de te revoir"}</h1>
            <p className="mt-2 text-muted">{signup ? "Un clic avec Google, et tu branches Maavo sur ton IA." : "Connecte-toi pour retrouver ton espace."}</p>
          </div>
          {erreur && (
            <p role="alert" className="mt-5 rounded-xl bg-[#fdecec] px-4 py-3 text-sm text-[#8f2a24]">
              {erreur}
            </p>
          )}
          <div className="mt-7">
            <GoogleButton next={next} size="md" className="min-h-12 text-base" />
          </div>
          <div className="my-6 flex items-center gap-3 text-sm text-muted" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            ou avec ton e-mail
            <span className="h-px flex-1 bg-line" />
          </div>
          <LoginForm next={next} defaultEmail={typeof sp.email === "string" ? sp.email : ""} />
          <p className="mt-6 text-center text-xs text-muted">
            En continuant, tu acceptes les{" "}
            <a href="/legal/cgv" className="underline underline-offset-2">
              CGV
            </a>{" "}
            et la{" "}
            <a href="/legal/confidentialite" className="underline underline-offset-2">
              politique de confidentialité
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
