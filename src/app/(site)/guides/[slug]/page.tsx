import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guides, getGuide } from "@/content/guides";
import { JsonLd } from "@/components/JsonLd";
import { siteUrl } from "@/lib/env";
import { delaiResultat } from "@/content/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return {};
  return {
    title: { absolute: `${g.titreSeo} · Maavo` },
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", title: g.titre, description: g.description, url: `/guides/${g.slug}` },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const url = `${siteUrl}/guides/${g.slug}`;
  const autres = guides.filter((x) => x.slug !== g.slug).slice(0, 3);

  return (
    <article className="container-page max-w-3xl py-12 sm:py-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: g.titre,
              description: g.description,
              datePublished: g.date,
              dateModified: g.date,
              inLanguage: "fr-FR",
              mainEntityOfPage: url,
              author: { "@type": "Organization", name: "Maavo", url: siteUrl },
              publisher: { "@type": "Organization", name: "Maavo", url: siteUrl },
            },
            {
              "@type": "FAQPage",
              mainEntity: g.faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.r },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
                { "@type": "ListItem", position: 2, name: "Guides", item: `${siteUrl}/guides` },
                { "@type": "ListItem", position: 3, name: g.titre, item: url },
              ],
            },
          ],
        }}
      />
      <nav aria-label="Fil d'Ariane" className="text-sm text-muted">
        <Link href="/guides" className="hover:text-ink">Guides</Link>
      </nav>
      <h1 className="mt-3 text-[34px] leading-tight sm:text-[44px]" style={{ letterSpacing: "-0.03em" }}>
        {g.titre}
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-muted">{g.intro}</p>

      <div className="mt-10 space-y-10 text-[16px] leading-relaxed">
        {g.sections.map((s) => (
          <section key={s.titre}>
            <h2 className="text-2xl font-semibold" style={{ letterSpacing: "-0.02em" }}>{s.titre}</h2>
            {s.paragraphes.map((p) => (
              <p key={p} className="mt-3">{p}</p>
            ))}
            {s.liste && (
              <ul className="mt-3 space-y-1">
                {s.liste.map((li) => (
                  <li key={li} className="ml-5 list-disc">{li}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <aside className="mt-12 rounded-[16px] bg-night p-6 text-white sm:p-8">
        <p className="text-xl font-semibold">Tu veux savoir ce qui bloque sur ton site&nbsp;?</p>
        <p className="mt-2 text-white/75">
          Colle le lien de ton site : Maavo te donne un score, tes 3 problèmes principaux et le prompt pour corriger le
          premier. Gratuit, sans carte bancaire. {delaiResultat}.
        </p>
        <Link href="/audit" className="btn-primary mt-5 inline-flex">
          Faire l&apos;audit gratuit
        </Link>
      </aside>

      <section className="mt-12" aria-labelledby="faq-guide">
        <h2 id="faq-guide" className="text-2xl font-semibold">Questions fréquentes</h2>
        <dl className="mt-4 space-y-5">
          {g.faq.map((f) => (
            <div key={f.q}>
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1 text-muted">{f.r}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12" aria-labelledby="autres-guides">
        <h2 id="autres-guides" className="text-lg font-semibold">À lire aussi</h2>
        <ul className="mt-3 space-y-2">
          {autres.map((a) => (
            <li key={a.slug}>
              <Link href={`/guides/${a.slug}`} className="text-accent-ink underline-offset-2 hover:underline">
                {a.titre}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
