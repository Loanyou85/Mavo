import type { Metadata } from "next";
import { AuditWizard } from "@/components/AuditWizard";

export const metadata: Metadata = {
  title: "Audit gratuit",
  description: "5 questions, sans carte bancaire. Mavo te dit pourquoi ton site ne vend pas et quoi corriger en premier.",
};

export default async function AuditPage(props: PageProps<"/audit">) {
  const sp = await props.searchParams;
  const url = typeof sp.url === "string" ? sp.url : undefined;
  const outil = typeof sp.outil === "string" ? sp.outil : undefined;
  return (
    <section className="container-page py-10 sm:py-16">
      <AuditWizard initialUrl={url} initialTool={outil} />
    </section>
  );
}
