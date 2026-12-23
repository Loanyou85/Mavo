import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/content/guides";

export const metadata: Metadata = {
  title: "Guides : pourquoi ton site ne vend pas",
  description:
    "Des guides concrets pour comprendre pourquoi ton site ou ton SaaS ne vend pas, l'analyser et corriger ce qui compte en premier.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <section className="container-page max-w-3xl py-12 sm:py-16">
      <h1 className="text-[36px] leading-tight sm:text-[44px]" style={{ letterSpacing: "-0.03em" }}>
        Guides
      </h1>
      <p className="mt-4 text-lg text-muted">
        Pourquoi ton site ne vend pas, comment l&apos;analyser, et quoi corriger en premier.
      </p>
      <ul className="mt-10 space-y-4">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link
              href={`/guides/${g.slug}`}
              className="block rounded-[14px] border border-line bg-white p-5 transition hover:border-ink/30"
            >
              <h2 className="text-lg font-semibold">{g.titre}</h2>
              <p className="mt-1 text-sm text-muted">{g.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
