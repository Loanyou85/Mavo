import type { Metadata } from "next";
import { AuditWizard } from "@/components/AuditWizard";

export const metadata: Metadata = {
  alternates: { canonical: "/audit" },
  title: "Audit express",
  description: "Colle ton lien, réponds à 4 questions : Maavo te dit pourquoi ton site ne vend pas et quoi corriger en premier. 2,99 €.",
};

export default async function AuditPage(props: PageProps<"/audit">) {
  const sp = await props.searchParams;
  const url = typeof sp.url === "string" ? sp.url : undefined;
  return (
    <section className="container-page py-10 sm:py-16">
      <AuditWizard initialUrl={url} />
    </section>
  );
}
