import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Connexion", robots: { index: false, follow: false } };

export default async function ConnexionPage(props: PageProps<"/connexion">) {
  const sp = await props.searchParams;
  const rawNext = typeof sp.next === "string" ? sp.next : "/app";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/app";
  const user = await getUser();
  if (user) redirect(next);

  return (
    <section className="container-page max-w-md py-14 sm:py-20">
      <span aria-hidden="true" className="text-3xl">🔑</span>
      <h1 className="mt-3 text-[32px] leading-tight sm:text-[40px]">Accède à ton espace</h1>
      <p className="mt-2 mb-8 text-muted">On t&apos;envoie un lien de connexion par e-mail.</p>
      <LoginForm
        next={next}
        defaultEmail={typeof sp.email === "string" ? sp.email : ""}
        linkError={sp.erreur === "lien"}
      />
    </section>
  );
}
