import Image from "next/image";
import { UrlForm } from "@/components/UrlForm";
import { FunnelBars } from "@/components/FunnelBars";
import { ScoreRing, SubScores } from "@/components/ScoreRing";
import { PromptBlock } from "@/components/CopyButton";
import { HeroVisual } from "@/components/HeroVisual";
import { Rings } from "@/components/Rings";
import { Pricing } from "@/components/Pricing";
import { Faq } from "@/components/Faq";
import { Placeholder } from "@/components/Placeholder";
import { TrackOnMount } from "@/components/TrackOnMount";
import { PROMPT_FOOTER } from "@/lib/prompts";
import { delaiResultat, site } from "@/content/site";

/** Outils où le prompt se colle tel quel (affichés sous le bandeau). */
const OUTILS_IA = ["Lovable", "Claude Code", "Cursor", "Replit", "Codex", "Bolt", "v0"];

function SectionHead({ id, eyebrow, title, intro, center = false }: { id: string; eyebrow: string; title: string; intro?: string; center?: boolean }) {
  return (
    <div className={`mb-8 max-w-2xl sm:mb-12 ${center ? "mx-auto text-center" : ""}`}>
      <p className="text-sm font-semibold text-accent-ink">{eyebrow}</p>
      <h2 id={id} className="section-title mt-3">
        {title}
      </h2>
      {intro && <p className="mt-3 text-[17px] text-muted sm:mt-4 sm:text-lg">{intro}</p>}
    </div>
  );
}

function Check({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </svg>
  );
}

const ETAPES = [
  {
    n: "01",
    titre: "Colle ton lien",
    texte: "Juste le lien de ton site, puis quatre questions rapides. Sans carte bancaire.",
  },
  {
    n: "02",
    titre: "Maavo trouve ce qui bloque",
    texte: "Ton site est lu comme le lit un visiteur : le message, la confiance, l'action à faire, le mobile. On trouve l'endroit exact où il abandonne.",
  },
  {
    n: "03",
    titre: "Tu colles le prompt",
    texte: "Au moment du prompt, tu choisis ton outil (Lovable, Claude Code, Cursor…) et il est écrit pour lui. Tu le colles, tu vérifies, tu mets en ligne.",
  },
];

const EXEMPLE_PROMPT =
  "Dans mon projet Lovable, modifie le haut de la page d'accueil :\n" +
  "- Remplace le titre par une phrase qui dit pour qui est l'outil et ce qu'il fait gagner.\n" +
  "- Ajoute sous le titre un seul bouton « Essayer gratuitement ».\n" +
  "- Vérifie que le bouton est visible sans faire défiler sur un écran de 390 px.\n" +
  "Ne touche à rien d'autre.\n\n" +
  PROMPT_FOOTER;

export default function HomePage() {
  const apres = site.hormyxApres;
  const fondateur = site.fondateur;

  return (
    <>
      <TrackOnMount name="visite_accueil" />

      {/* ------------------------------------------------------------------ */}
      {/* Bandeau                                                             */}
      {/* ------------------------------------------------------------------ */}
      {/* Le bandeau remonte sous la barre de navigation flottante (-mt) pour que le fond soit continu. */}
      <section className="relative -mt-[76px] overflow-hidden border-b border-line/70 bg-paper sm:-mt-20" aria-labelledby="titre">
        <div className="container-wide relative pb-16 pt-[124px] sm:pb-20 sm:pt-40">
          <div className="grid grid-cols-1 items-center gap-12 sm:gap-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px] font-semibold shadow-[0_1px_2px_rgba(15,15,15,0.04)]">
                <span className="text-ink">Pour les fondateurs de SaaS</span>
                <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
                <span className="text-muted">Audit gratuit</span>
              </p>

              <h1
                id="titre"
                className="mt-6 text-[44px] leading-[1.02] sm:text-[64px] lg:text-[68px]"
                style={{ letterSpacing: "-0.045em" }}
              >
                Ton site ne vend pas ?{" "}
                <span className="text-accent-ink lg:block">
                  <span className="whitespace-nowrap">Corrige-le</span> en un prompt.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
                Colle ton lien. Maavo trouve où tes visiteurs abandonnent, te dit quoi corriger en premier et écrit le
                prompt à coller dans ton outil.
              </p>

              <div className="mt-8 max-w-2xl">
                <UrlForm />
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 pl-1 text-sm text-muted">
                  {["Gratuit", delaiResultat, "Sans carte bancaire", "Rapport privé"].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <Check className="text-accent-ink" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <HeroVisual />
          </div>

          <div className="mt-16 border-t border-line pt-8 sm:mt-20">
            <p className="text-center text-sm text-muted">Un prompt prêt à coller dans</p>
            <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 sm:gap-x-10 sm:gap-y-3">
              {OUTILS_IA.map((t) => (
                <li key={t} className="text-lg font-semibold tracking-tight text-[#55554f]">
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-center text-sm text-muted">
              Webflow, Shopify ou Wix : tu reçois la liste des modifications à faire à la main.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Comment ça marche                                                   */}
      {/* ------------------------------------------------------------------ */}
      <section id="comment" className="container-wide scroll-mt-28 py-16 sm:py-28" aria-labelledby="comment-titre">
        <SectionHead
          id="comment-titre"
          eyebrow="Comment ça marche ?"
          title="Trois étapes. Aucune compétence technique."
          intro="Tu n'as pas besoin de savoir pourquoi ton site ne vend pas. C'est notre travail."
        />
        <ol className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {ETAPES.map((e) => (
            <li key={e.n} className="card flex gap-4 rounded-2xl p-5 sm:p-7 md:flex-col md:gap-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft font-mono text-sm font-semibold text-accent-ink md:h-auto md:w-auto md:justify-start md:bg-transparent">
                {e.n}
              </span>
              <div>
                <h3 className="text-lg sm:text-xl md:mt-6">{e.titre}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted sm:mt-2">{e.texte}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Fonctionnalités                                                     */}
      {/* ------------------------------------------------------------------ */}
      <section id="fonctionnalites" className="scroll-mt-28 bg-block py-16 sm:py-28" aria-labelledby="fonct-titre">
        <div className="container-wide">
          <SectionHead
            id="fonct-titre"
            eyebrow="Fonctionnalités"
            title="Tout pour savoir quoi corriger. Rien de plus."
            intro="Un score, ton entonnoir, trois corrections dans l'ordre et le prompt pour chacune."
          />

          <div className="grid gap-3 sm:gap-4 lg:grid-cols-6">
            <article className="card rounded-2xl p-5 sm:p-7 lg:col-span-3">
              <h3 className="text-xl">Un score sur 100</h3>
              <p className="mt-2 text-[15px] text-muted">Quatre sous-notes pour voir d&apos;un coup d&apos;œil où ça coince.</p>
              <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
                <ScoreRing score={58} size={120} />
                <div className="w-full">
                  <SubScores
                    items={[
                      { label: "Message", value: 45 },
                      { label: "Confiance", value: 60 },
                      { label: "Action", value: 52 },
                      { label: "Mobile", value: 74 },
                    ]}
                  />
                </div>
              </div>
            </article>

            <article className="card rounded-2xl p-5 sm:p-7 lg:col-span-3">
              <h3 className="text-xl">Ton entonnoir, étape par étape</h3>
              <p className="mt-2 text-[15px] text-muted">On te montre l&apos;étape où tu perds le plus de monde.</p>
              <div className="mt-6">
                <FunnelBars
                  steps={[
                    { label: "Visites", value: 1200 },
                    { label: "Inscriptions", value: 36 },
                    { label: "Écrans de paiement", value: 9 },
                    { label: "Ventes", value: 2 },
                  ]}
                />
              </div>
            </article>

            <article className="card rounded-2xl p-5 sm:p-7 lg:col-span-2">
              <h3 className="text-xl">Trois corrections, dans l&apos;ordre</h3>
              <p className="mt-2 text-[15px] text-muted">La plus rentable d&apos;abord. Pas une liste de cinquante conseils.</p>
              <ol className="mt-6 space-y-2">
                {[
                  "Dire en une phrase pour qui est l'outil",
                  "Un seul bouton visible sans défiler",
                  "Montrer le prix avant l'inscription",
                ].map((t, i) => (
                  <li key={t} className="flex items-start gap-3 rounded-xl border border-line bg-white px-3 py-2.5 text-[14.5px]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-bold text-accent-ink">
                      {i + 1}
                    </span>
                    {t}
                  </li>
                ))}
              </ol>
            </article>

            <article className="card rounded-2xl p-5 sm:p-7 lg:col-span-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl">Le prompt, écrit pour ton outil</h3>
                  <p className="mt-2 text-[15px] text-muted">Tu choisis ton outil au moment de copier le prompt. Précis, limité à ce qu&apos;il faut changer.</p>
                </div>
                <ul className="flex flex-wrap gap-1.5" aria-label="Outils pris en charge">
                  {["Lovable", "Claude Code", "Cursor", "Replit", "Codex"].map((t, i) => (
                    <li
                      key={t}
                      className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                        i === 0 ? "border-accent bg-accent-soft text-accent-ink" : "border-line text-muted"
                      }`}
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6">
                <PromptBlock title="Prompt pour la correction n°1 · Lovable" text={EXEMPLE_PROMPT} />
              </div>
            </article>
          </div>
          <p className="mt-4 text-sm text-muted">Données d&apos;exemple, fictives.</p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Résultats                                                           */}
      {/* ------------------------------------------------------------------ */}
      <section id="resultats" className="container-wide scroll-mt-28 py-16 sm:py-28" aria-labelledby="resultats-titre">
        <SectionHead
          id="resultats-titre"
          eyebrow="Résultats"
          title="Un cas réel : Hormyx"
          intro="Un bilan en ligne. 30 jours de trafic payant."
        />
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]">
              96 % des visiteuses partaient avant même de commencer.
            </p>
            <p className="mt-4 text-lg text-muted">
              Le problème n&apos;était pas les pubs. C&apos;était la page sur laquelle elles arrivaient.
            </p>
          </div>
          <div className="grid gap-4">
            <div className="card rounded-2xl p-5 sm:p-7">
              <h3 className="mb-5 text-base">Avant</h3>
              <FunnelBars
                steps={[
                  { label: "Visites", value: 862 },
                  { label: "Bilans commencés", value: 29 },
                  { label: "Bilans terminés", value: 4 },
                  { label: "Ventes", value: 0 },
                ]}
              />
            </div>
            {apres ? (
              <div className="card rounded-2xl p-5 sm:p-7">
                <h3 className="mb-5 text-base">Après corrections</h3>
                <FunnelBars
                  steps={[
                    { label: "Visites", value: apres.visites },
                    { label: "Bilans commencés", value: apres.commences },
                    { label: "Bilans terminés", value: apres.termines },
                    { label: "Ventes", value: apres.ventes },
                  ]}
                  caption={apres.texte}
                />
              </div>
            ) : (
              <Placeholder label="chiffres après corrections" />
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Appel avant les tarifs                                               */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-wide pb-16 sm:pb-28" aria-labelledby="final">
        <div className="stage-blue relative overflow-hidden rounded-[28px] px-5 py-12 text-white sm:px-14 sm:py-20">
          <Rings className="pointer-events-none absolute -left-40 -top-56 h-[620px] w-[620px]" />
          <Rings className="pointer-events-none absolute -bottom-72 -right-40 h-[620px] w-[620px]" stroke="rgba(255,255,255,0.10)" />
          <div className="relative mx-auto max-w-3xl text-center">
            <h2 id="final" className="section-title text-white">
              Découvre pourquoi ton site ne vend pas.
            </h2>
            <p className="mt-4 text-lg text-white/85">Colle ton lien. {delaiResultat}. Gratuit.</p>
            <div className="mt-8 text-left">
              <UrlForm onBlue />
            </div>
          </div>
        </div>
      </section>
      {/* ------------------------------------------------------------------ */}
      {/* Tarifs                                                              */}
      {/* ------------------------------------------------------------------ */}
      <section id="tarifs" className="scroll-mt-28 bg-block py-16 sm:py-28" aria-labelledby="tarifs-titre">
        <div className="container-wide">
          <SectionHead
            id="tarifs-titre"
            eyebrow="Tarifs"
            title="Commence gratuitement."
            intro="Passe à la suite seulement si ça t'aide."
            center
          />
          <Pricing />
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Qui est derrière Maavo                                               */}
      {/* ------------------------------------------------------------------ */}
      {fondateur ? (
        <section className="container-wide py-16 sm:py-28" aria-labelledby="qui">
          <SectionHead id="qui" eyebrow="L'équipe" title="Qui est derrière Maavo" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Image
              src={fondateur.photo}
              alt={`Photo de ${fondateur.nom}`}
              width={112}
              height={112}
              className="h-28 w-28 rounded-full object-cover"
            />
            <div>
              <p className="text-lg font-semibold">{fondateur.nom}</p>
              {fondateur.lignes.map((l) => (
                <p key={l} className="mt-1 text-[15px] text-muted">
                  {l}
                </p>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="container-wide py-6">
          <Placeholder label="section « Qui est derrière Maavo » : photo + 3 lignes" />
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* FAQ                                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section id="faq" className="container-wide scroll-mt-28 py-16 sm:py-28" aria-labelledby="faq-titre">
        <div className="grid gap-2 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
          <SectionHead id="faq-titre" eyebrow="FAQ" title="Questions fréquentes" />
          <Faq />
        </div>
      </section>

    </>
  );
}
