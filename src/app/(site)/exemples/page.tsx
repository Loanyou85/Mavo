import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { Placeholder } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Exemples",
  description: "Analyses réelles de sites SaaS, publiées avec l'accord de leurs fondateurs.",
  robots: site.exemples.length ? undefined : { index: false, follow: true },
};

export default function ExemplesPage() {
  const items = site.exemples;
  return (
    <section className="container-page py-12 sm:py-20">
      <span aria-hidden="true" className="text-3xl">🗂️</span>
      <h1 className="mt-3 text-[40px] leading-[1.05] sm:text-[56px]" style={{ letterSpacing: "-0.04em" }}>
        Exemples
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Des analyses réelles, publiées avec l&apos;accord des fondateurs concernés.
      </p>

      {items.length === 0 ? (
        <div className="mt-10 space-y-4">
          <div className="block-soft p-6">
            <p className="font-semibold">Les premières analyses arrivent bientôt.</p>
            <p className="mt-1 text-muted">En attendant, lance l&apos;audit gratuit de ton site.</p>
            <Link href="/audit" className="btn-primary mt-4">Audit gratuit</Link>
          </div>
          <Placeholder label="analyses réelles (src/content/site.ts → exemples)" />
        </div>
      ) : (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {items.map((e) => (
            <li key={e.slug} className="card p-5">
              <p className="eyebrow">{e.outil}</p>
              <h2 className="mt-1 text-xl">{e.site}</h2>
              <p className="mt-3 text-[15px] text-muted">{e.resume}</p>
              <p className="mt-4 text-sm">
                Score : <strong>{e.scoreAvant}/100</strong>
                {e.scoreApres !== null && (
                  <>
                    {" "}→ <strong>{e.scoreApres}/100</strong> après corrections
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
