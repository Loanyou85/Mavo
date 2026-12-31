import Link from "next/link";
import { GoogleButton } from "@/components/GoogleButton";
import { Reviews } from "@/components/site/Reviews";
import { HomeFaq } from "@/components/site/HomeFaq";
import { Founder } from "@/components/site/Founder";
import { AuditMock, ChatPrompt, FixMock, FunnelMock, NextFixMock, ToolsMock } from "@/components/mock/Mockups";
import { IconCheck, MaavoMark } from "@/components/icons";
import { avis, avisSontDesExemples } from "@/content/site";

const STEPS: { id: string; title: string; points: string[]; mock: React.ReactNode; exemple?: boolean }[] = [
  {
    id: "audit",
    title: "Audit en 1 minute",
    points: [
      "Ton site ouvert comme un vrai visiteur, sur mobile et sur ordinateur",
      "Un score sur 100 : message, confiance, action, mobile",
      "Tes problèmes classés, du plus coûteux en ventes au moins coûteux",
    ],
    mock: <AuditMock />,
    exemple: true,
  },
  {
    id: "correction",
    title: "Corrections appliquées",
    points: [
      "Chaque problème arrive avec sa correction prête à appliquer",
      "Dans Lovable, Cursor ou Claude Code, ton IA l'applique directement dans ton code",
      "Webflow, Wix ou Shopify : la liste exacte des modifications à faire",
    ],
    mock: <FixMock />,
    exemple: true,
  },
  {
    id: "priorite",
    title: "Une priorité à la fois",
    points: [
      "La correction qui rapporte le plus d'abord, pas trente conseils",
      "Tu valides, Maavo passe à la suivante",
      "Relance un audit : avant / après, tu vois ton score monter",
    ],
    mock: <NextFixMock />,
    exemple: true,
  },
  {
    id: "entonnoir",
    title: "Ton entonnoir, semaine après semaine",
    points: [
      "Donne tes chiffres à ton IA en une phrase",
      "Maavo trouve l'étape où tu perds le plus de monde",
      "Et oriente les corrections là où ça rapporte vraiment",
    ],
    mock: <FunnelMock />,
    exemple: true,
  },
  {
    id: "outils",
    title: "Partout où tu codes",
    points: [
      "Claude, Claude Code, Lovable, Cursor et tous les outils compatibles MCP",
      "Branché en 1 minute avec ton compte Google",
      "Et en Pro : l'audit des sites de tes concurrents",
    ],
    mock: <ToolsMock />,
  },
];

/** Étapes suivies d'un bouton : sans lui, la page défile longtemps sans rien proposer. */
const CTA_APRES = ["correction", "entonnoir"];

function Line({ className = "h-16" }: { className?: string }) {
  return <div aria-hidden="true" className={`mx-auto w-px bg-accent/60 ${className}`} />;
}

export default function HomePage() {
  const premiers = avis.slice(0, 3);
  const suivants = avis.slice(3, 6);

  return (
    <>
      {/* Bandeau */}
      <section className="glow-top -mt-16 pt-16 sm:-mt-20 sm:pt-20">
        <div className="container-page pt-10 pb-16 text-center sm:pt-14 sm:pb-20">
          <p className="animate-fade-up inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[15px] text-ink-soft">
            <span className="flex items-center gap-1.5 font-medium">
              <MaavoMark className="h-4 w-4" /> Connecteur pour ton IA
            </span>
            <span aria-hidden="true" className="text-line">
              ·
            </span>
            <span>
              Fonctionne avec <strong className="font-semibold text-ink">Claude</strong>, <strong className="font-semibold text-ink">Lovable</strong> et{" "}
              <strong className="font-semibold text-ink">Cursor</strong>
            </span>
          </p>
          <h1 className="title-xl mx-auto mt-6 max-w-4xl">
            Fais vendre ton SaaS <span className="mark">en 1 prompt</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-xl leading-snug text-muted sm:text-[1.65rem]">
            Tu lances ton SaaS et les clients ne viennent pas&nbsp;? Maavo trouve ce qui bloque sur ton site, et le corrige directement dans{" "}
            <span className="font-medium text-ink">ton IA</span>
          </p>
          <div className="mx-auto mt-9 max-w-sm">
            <GoogleButton next="/app" />
            <p className="mt-3 text-[15px] text-muted">
              <strong className="font-semibold text-ink">Dès 19&nbsp;€/mois</strong> · Sans engagement · Résiliable en 1&nbsp;clic
            </p>
            <p className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[15px] text-ink-soft">
              <Link href="/tarifs" className="underline underline-offset-4 hover:text-ink">
                Voir les tarifs
              </Link>
              <Link href="/connexion?inscription=1" className="underline underline-offset-4 hover:text-ink">
                Continuer avec un e-mail
              </Link>
            </p>
          </div>
        </div>
        <div className="container-page pb-20 sm:pb-24">
          <Reviews items={premiers} exemples={avisSontDesExemples} />
        </div>
      </section>

      {/* Comment ça marche */}
      <section aria-labelledby="comment" className="container-page pb-8 text-center">
        <p className="eyebrow">Comment ça marche</p>
        <h2 id="comment" className="title-lg mt-3">
          Demande à ton IA
        </h2>
        <Line />
        <ChatPrompt />
        <Line className="h-20" />
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-ink shadow-[0_10px_30px_-6px_rgba(31,117,203,0.55)]">
          <MaavoMark className="h-9 w-9" color="#ffffff" />
        </div>
        <h2 className="title-lg mt-7">
          Maavo fait <span className="mark">le reste</span>
        </h2>
      </section>

      <section aria-label="Fonctionnalités" className="container-page pb-6">
        <ol className="relative">
          <div aria-hidden="true" className="absolute top-0 bottom-0 left-1/2 hidden w-px -translate-x-1/2 bg-accent/60 lg:block" />
          {STEPS.map((s, i) => {
            const mockLeft = i % 2 === 0;
            return (
              <li key={s.id} id={s.id} className="relative grid scroll-mt-24 items-center gap-8 py-10 lg:grid-cols-2 lg:gap-24 lg:py-16">
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 z-10 hidden h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-accent bg-white font-semibold text-accent-ink ring-8 ring-accent-soft lg:flex"
                >
                  {i + 1}
                </span>
                <div className={mockLeft ? "lg:order-1" : "lg:order-2"}>
                  {s.mock}
                  {s.exemple && <p className="mt-3 text-center text-[13px] text-muted">Exemple fictif, pour illustrer</p>}
                </div>
                <div className={`${mockLeft ? "lg:order-2" : "lg:order-1"}`}>
                  <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-accent font-semibold text-accent-ink lg:hidden">
                    {i + 1}
                  </span>
                  <h3 className="title-md">{s.title}</h3>
                  <ul className="mt-5 space-y-3.5">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-3 text-lg leading-snug text-ink-soft">
                        <IconCheck className="mt-1 h-5 w-5 shrink-0 text-accent-ink" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  {CTA_APRES.includes(s.id) && (
                    <div className="mt-7">
                      <Link href="/connexion?inscription=1" className="btn-dark btn-lg w-full sm:w-auto">
                        Démarrer
                      </Link>
                      <p className="mt-2.5 text-center text-sm text-muted sm:text-left">Dès 19&nbsp;€/mois · Sans engagement</p>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <Founder />

      {/* À toi de jouer */}
      <section className="container-page pt-6 pb-20 text-center sm:pb-24">
        <h2 className="title-lg mt-2">À toi de jouer</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted sm:text-xl">
          Dans <span className="mark text-ink">1 minute</span>, Maavo est branché sur ton IA, prêt à trouver ce qui bloque tes ventes
        </p>
        <Link href="/connexion?inscription=1" className="btn-dark btn-lg mt-8 px-8">
          Démarrer
        </Link>
        <p className="mt-3 text-[15px] text-muted">Dès 19&nbsp;€/mois · Sans engagement</p>
        {suivants.length > 0 && (
          <div className="mt-16 text-left">
            <Reviews items={suivants} offset={3} exemples={false} />
          </div>
        )}
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq" className="container-page pb-20 sm:pb-24">
        <h2 id="faq" className="title-lg mb-10 text-center">
          Questions fréquentes
        </h2>
        <HomeFaq />
      </section>

      {/* Dernier appel */}
      <section className="container-page pb-24 text-center">
        <h2 className="title-lg mx-auto max-w-3xl">
          Fais vendre ton SaaS <span className="mark">dès cette semaine</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted sm:text-xl">À partir de 19&nbsp;€/mois. Sans engagement, résiliable en 1 clic.</p>
        <div className="mx-auto mt-8 max-w-sm">
          <GoogleButton next="/app" />
          <Link href="/tarifs" className="mt-4 inline-block text-[15px] text-ink-soft underline underline-offset-4 hover:text-ink">
            Voir les tarifs
          </Link>
        </div>
      </section>
    </>
  );
}
