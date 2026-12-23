import Image from "next/image";
import { UrlForm } from "@/components/UrlForm";
import { FunnelBars } from "@/components/FunnelBars";
import { ScoreRing, SubScores } from "@/components/ScoreRing";
import { PromptBlock } from "@/components/CopyButton";
import { HeroVisual } from "@/components/HeroVisual";
import { Aurora } from "@/components/Aurora";
import { Tarifs } from "@/components/Tarifs";
import { Faq } from "@/components/Faq";
import { ChampsARemplir, Placeholder } from "@/components/Placeholder";
import { TrackOnMount } from "@/components/TrackOnMount";
import { PROMPT_FOOTER } from "@/lib/prompts";
import type { Metadata } from "next";

export const metadata: Metadata = { alternates: { canonical: "/" } };
import { delaiResultat, estRempli, etapesHormyx, site } from "@/content/site";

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

const ETAPES = ["Colle ton lien", "Maavo trouve ce qui bloque", "Tu colles le prompt"];

/** Étude de cas Hormyx : chiffres du tableau de bord, relevés le 23 décembre 2026. */
const CAS_HORMYX = [
  { titre: "Le constat", texte: "Les pubs amènent du monde : 980 visites en moins d'une semaine. Mais aucune vente." },
  { titre: "La fuite", texte: "942 visites sur 980 s'arrêtent avant le bilan. Presque tout se perd là, bien avant le prix et le paiement." },
  { titre: "La priorité", texte: "Corriger la page d'arrivée d'abord. Payer plus de pubs enverrait juste plus de monde vers la même fuite." },
];

const TABLEAU_HORMYX = [
  { nom: "Visites", valeur: "980", detail: "arrivées sur la page d'accueil" },
  { nom: "Bilan terminé", valeur: "13,2\u00a0%", detail: "5 sur 38 commencés" },
  { nom: "Paiement → achat", valeur: "0\u00a0%", detail: "0 achat sur 3 écrans de paiement" },
];

const EXEMPLE_PROMPT =
  "Dans mon projet Lovable, modifie le haut de la page d'accueil :\n" +
  "- Remplace le titre par une phrase qui dit pour qui est l'outil et ce qu'il fait gagner.\n" +
  "- Ajoute sous le titre un seul bouton « Essayer gratuitement ».\n" +
  "- Vérifie que le bouton est visible sans faire défiler sur un écran de 390 px.\n" +
  "Ne touche à rien d'autre.\n\n" +
  PROMPT_FOOTER;

export default function HomePage() {
  const apres = estRempli(site.hormyxApres) ? site.hormyxApres : null;
  const changements = estRempli(site.hormyxCorrections) ? site.hormyxCorrections : null;
  const scores = estRempli(site.hormyxScore) ? site.hormyxScore : null;
  const rapport = estRempli(site.hormyxRapport) ? site.hormyxRapport : null;
  const fondateur = site.fondateur;

  return (
    <>
      <TrackOnMount name="visite_accueil" />

      {/* ------------------------------------------------------------------ */}
      {/* Bandeau                                                             */}
      {/* ------------------------------------------------------------------ */}
      {/* Bandeau + « Comment ça marche » partagent un seul fond animé, sans coupure entre les deux.
          Le bloc remonte sous la barre de navigation flottante (-mt) pour que le fond soit continu. */}
      <div className="relative isolate -mt-[76px] overflow-hidden bg-night text-white sm:-mt-20">
        <Aurora variant="continu" />
      <section className="relative" aria-labelledby="titre">
        <div className="container-wide relative pb-16 pt-[124px] sm:pb-20 sm:pt-40">
          <div className="grid grid-cols-1 items-center gap-12 sm:gap-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-[13px] font-semibold">
                <span className="text-white">Pour les fondateurs de SaaS</span>
                <span className="h-1 w-1 rounded-full bg-accent-light" aria-hidden="true" />
                <span className="text-white/60">Audit express à 2,99 €</span>
              </p>

              <h1
                id="titre"
                className="mt-6 text-[44px] leading-[1.02] text-white sm:text-[64px] lg:text-[68px]"
                style={{ letterSpacing: "-0.045em" }}
              >
                Ton site ne vend pas ?{" "}
                <span className="text-accent-light lg:block">
                  <span className="whitespace-nowrap">Corrige-le</span> en un prompt.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-night-muted sm:text-xl">
                Colle ton lien. Maavo trouve où tes visiteurs abandonnent, te dit quoi corriger en premier et écrit le
                prompt à coller dans ton outil.
              </p>

              <div className="mt-8 max-w-2xl">
                <UrlForm inverted />
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 pl-1 text-sm text-white/70">
                  {["2,99 €", delaiResultat, "Sans abonnement", "Rapport privé"].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <Check className="text-accent-light" />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-1.5 pl-1 text-sm text-white/60">
                  Testé d&apos;abord sur Hormyx{"\u00a0"}:{" "}
                  <a
                    href="#resultats"
                    className="inline-block whitespace-nowrap py-2 text-white/80 underline decoration-white/30 underline-offset-4 hover:text-white"
                  >
                    voir le cas <span aria-hidden="true">→</span>
                  </a>
                </p>
              </div>
            </div>

            <HeroVisual />
          </div>

          <div className="mt-16 border-t border-white/10 pt-8 sm:mt-20">
            <p className="text-center text-sm text-white/50">Un prompt prêt à coller dans</p>
            <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 sm:gap-x-10 sm:gap-y-3">
              {OUTILS_IA.map((t) => (
                <li key={t} className="text-lg font-semibold tracking-tight text-white/70">
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-center text-sm text-white/45">
              Webflow, Shopify ou Wix : tu reçois la liste des modifications à faire à la main.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Comment ça marche                                                   */}
      {/* ------------------------------------------------------------------ */}
      <section id="comment" className="relative scroll-mt-28" aria-labelledby="comment-titre">
        <div className="container-wide relative pb-16 pt-20 text-center sm:pb-24 sm:pt-28">
          <p className="inline-flex rounded-full border border-accent/45 px-5 py-2 text-[15px] font-bold text-accent-light">
            Comment ça marche ?
          </p>
          <h2 id="comment-titre" className="mx-auto mt-8 max-w-3xl text-[34px] font-normal leading-[1.1] text-white sm:text-[52px]">
            Du lien au prompt <strong className="font-bold">en 3 étapes</strong>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-night-muted sm:text-lg">
            Pas de jargon. Pas de compétences techniques.
            <br className="hidden sm:block" /> Juste ce qu&apos;il faut corriger, et le prompt pour le faire.
          </p>

          <div className="mx-auto mt-14 max-w-4xl rounded-3xl border border-white/12 bg-[linear-gradient(180deg,rgba(35,131,226,0.24)_0%,rgba(35,131,226,0.10)_100%)] p-5 text-left shadow-[0_40px_80px_-40px_rgba(35,131,226,0.6)] backdrop-blur-md sm:mt-20 sm:p-10">
            <div className="flex items-start gap-4">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="40" height="40" className="mt-1 hidden shrink-0 text-accent-light sm:block" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2" />
                <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" />
              </svg>
              <div>
                <h3 className="font-display text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-accent-light sm:text-[40px]">Colle le lien de ton site</h3>
                <p className="mt-3 text-[16px] leading-relaxed text-white/85 sm:text-[17px]">
                  Maavo le lit comme un visiteur et trouve où il abandonne.
                  <br className="hidden sm:block" /> Tu reçois la correction à faire en premier, puis le prompt pour ton outil.
                </p>
              </div>
            </div>
            <div className="mt-8">
              <UrlForm inverted />
            </div>
            <ol className="mt-8 grid gap-3 border-t border-white/12 pt-6 sm:grid-cols-3 sm:gap-4">
              {ETAPES.map((e, i) => (
                <li key={e} className="flex items-center gap-3 text-[15px] text-white/85">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/25 text-[13px] font-bold text-white">
                    {i + 1}
                  </span>
                  {e}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
        {/* Fondu vers la section claire suivante */}
        <div className="relative h-16 bg-gradient-to-b from-transparent to-block sm:h-24" aria-hidden="true" />
      </div>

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
                <ScoreRing score={rapport?.score ?? 58} size={120} />
                <div className="w-full">
                  <SubScores
                    items={[
                      { label: "Message", value: rapport?.message ?? 45 },
                      { label: "Confiance", value: rapport?.confiance ?? 60 },
                      { label: "Action", value: rapport?.action ?? 52 },
                      { label: "Mobile", value: rapport?.mobile ?? 74 },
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
                  steps={
                    rapport
                      ? etapesHormyx(rapport.entonnoir)
                      : [
                          { label: "Visites", value: 1200 },
                          { label: "Inscriptions", value: 36 },
                          { label: "Écrans de paiement", value: 9 },
                          { label: "Ventes", value: 2 },
                        ]
                  }
                />
              </div>
            </article>

            <article className="card rounded-2xl p-5 sm:p-7 lg:col-span-2">
              <h3 className="text-xl">Trois corrections, dans l&apos;ordre</h3>
              <p className="mt-2 text-[15px] text-muted">La plus rentable d&apos;abord. Pas une liste de cinquante conseils.</p>
              <ol className="mt-6 space-y-2">
                {(rapport?.corrections ?? [
                  "Dire en une phrase pour qui est l'outil",
                  "Un seul bouton visible sans défiler",
                  "Montrer le prix avant l'inscription",
                ]).map((t, i) => (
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
                <PromptBlock title={`Prompt pour la correction n°1 · ${rapport?.outil ?? "Lovable"}`} text={rapport?.prompt ?? EXEMPLE_PROMPT} />
              </div>
            </article>
          </div>
          <p className="mt-4 text-sm text-muted">
            {rapport ? "Extrait du vrai rapport d'Hormyx." : "Données d'exemple, fictives."}
          </p>
          {!rapport && (
            <ChampsARemplir
              className="mt-4"
              titre="Extrait du vrai rapport d'Hormyx."
              champs={[
                "Score", "Message", "Confiance", "Action", "Mobile",
                "Visites", "Bilans commencés", "Bilans terminés", "Ventes",
                "Correction 1", "Correction 2", "Correction 3", "Prompt n°1", "Outil",
              ].map((c) => [c, "À REMPLIR"])}
            />
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Résultats                                                           */}
      {/* ------------------------------------------------------------------ */}
      <section id="resultats" className="container-wide scroll-mt-28 py-16 sm:py-28" aria-labelledby="resultats-titre">
        <SectionHead
          id="resultats-titre"
          eyebrow="Étude de cas · hormyx.io"
          title={"980 visites. 0\u00a0vente. Pourquoi\u00a0?"}
          intro="Hormyx est un bilan en ligne, créé par le fondateur de Maavo. Moins d'une semaine de trafic payant, et personne n'achète."
        />
        <div className={`grid items-center gap-8 lg:gap-14 ${apres ? "" : "lg:grid-cols-2"}`}>
          <div>
            <p className="text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]">
              96 % des visiteuses partaient avant même de commencer.
            </p>
            <p className="mt-4 text-lg text-muted">
              Le problème n&apos;était pas les pubs. C&apos;était la page sur laquelle elles arrivaient.
            </p>
            {scores ? (
              <p className="mt-4 text-lg text-muted">
                Le score Maavo de la page est passé de {scores.avant} à {scores.apres}/100.
              </p>
            ) : (
              <ChampsARemplir
                className="mt-4"
                titre="Le score Maavo de la page est passé de [SCORE AVANT] à [SCORE APRÈS]/100."
              />
            )}
          </div>
          <div className={`grid gap-4 ${apres ? "md:grid-cols-2" : ""}`}>
            <div className="card rounded-2xl p-5 sm:p-7">
              <h3 className="mb-5 text-base">{apres ? "Avant" : "Le parcours des visites"}</h3>
              <FunnelBars
                steps={[
                  { label: "Visites", value: 980 },
                  { label: "Bilans commencés", value: 38 },
                  { label: "Bilans terminés", value: 5 },
                  { label: "Ventes", value: 0 },
                ]}
              />
            </div>
            {apres ? (
              <div className="card rounded-2xl p-5 sm:p-7">
                <h3 className="mb-5 text-base">Après les 3 corrections Maavo</h3>
                <FunnelBars steps={etapesHormyx(apres)} />
              </div>
            ) : (
              <ChampsARemplir
                titre="Après les 3 corrections Maavo"
                champs={["Visites", "Bilans commencés", "Bilans terminés", "Ventes"].map((c) => [c, "CHIFFRE RÉEL"])}
              />
            )}
            {changements ? (
              <p className={`text-[15px] text-muted ${apres ? "md:col-span-2" : ""}`}>
                Ce qu&apos;on a changé : {changements.join(", ")}.
              </p>
            ) : (
              <ChampsARemplir
                className={apres ? "md:col-span-2" : ""}
                titre="Ce qu'on a changé : [CORRECTION 1], [CORRECTION 2], [CORRECTION 3]."
              />
            )}
          </div>
        </div>
        <article className="card mt-8 rounded-2xl p-5 sm:mt-12 sm:p-8" aria-labelledby="cas">
          <h3 id="cas" className="text-xl sm:text-2xl">Le cas en 3 points</h3>
          <dl className="mt-5 grid gap-5 md:grid-cols-3 md:gap-8">
            {CAS_HORMYX.map((c) => (
              <div key={c.titre}>
                <dt className="font-semibold">{c.titre}</dt>
                <dd className="mt-1.5 text-[16px] leading-relaxed text-muted">{c.texte}</dd>
              </div>
            ))}
          </dl>
          <figure className="mt-7">
            <div className="rounded-2xl bg-[#fff6f1] p-4 sm:p-6">
              <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#b81f74]">Sur 7 jours</p>
              <dl className="mt-3 grid gap-3 md:grid-cols-3 md:gap-4">
                {TABLEAU_HORMYX.map((t) => (
                  <div key={t.nom} className="rounded-[18px] bg-white p-4 shadow-[0_2px_12px_rgba(80,20,50,0.06)] sm:p-5">
                    <dt className="text-[15px] font-semibold text-[#6b5563]">{t.nom}</dt>
                    <dd>
                      <span className="mt-1 block text-[30px] font-extrabold leading-tight tracking-tight text-[#2a1526]">{t.valeur}</span>
                      <span className="mt-1 block text-[14px] text-[#6b5563]">{t.detail}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <figcaption className="mt-3 text-sm text-muted">Chiffres du tableau de bord d&apos;Hormyx, relevés le 23 décembre 2026.</figcaption>
          </figure>
        </article>
        {site.temoignages.length > 0 && (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {site.temoignages.map((t) => (
              <li key={t.nom} className="card rounded-2xl p-5 sm:p-7">
                <blockquote className="text-[17px] leading-relaxed">« {t.texte} »</blockquote>
                <p className="mt-3 text-sm text-muted">
                  {t.nom}, {t.site}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Tarifs                                                              */}
      {/* ------------------------------------------------------------------ */}
      <section id="tarifs" className="scroll-mt-28 bg-block py-16 sm:py-28" aria-labelledby="tarifs-titre">
        <div className="container-wide">
          <SectionHead
            id="tarifs-titre"
            eyebrow="Tarifs"
            title="Commence par l'audit express."
            intro={"2,99\u00a0€ pour voir ce qui bloque. Tu passes au diagnostic ou au suivi seulement si l'audit t'a convaincu."}
            center
          />
          <Tarifs />
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Qui est derrière Maavo                                               */}
      {/* ------------------------------------------------------------------ */}
      {fondateur ? (
        <section className="container-wide py-16 sm:py-28" aria-labelledby="qui">
          <SectionHead id="qui" eyebrow="L'équipe" title="Qui est derrière Maavo" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {fondateur.photo ? (
              <Image
                src={fondateur.photo}
                alt={`${fondateur.nom}, fondateur de Maavo`}
                width={112}
                height={112}
                className="h-28 w-28 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-accent-ink text-4xl font-bold text-white"
              >
                {fondateur.nom.trim().charAt(0).toUpperCase()}
              </span>
            )}
            <div>
              <p className="text-lg font-semibold">{fondateur.nom}</p>
              <p className="text-[15px] font-medium">{fondateur.role}</p>
              {fondateur.lignes.map((l) => (
                <p key={l} className="mt-1 text-[15px] text-muted">
                  {l}
                </p>
              ))}
              {fondateur.linkedin && (
                <a href={fondateur.linkedin} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-block text-[15px]">
                  Me suivre sur LinkedIn
                </a>
              )}
              {(!fondateur.photo || !fondateur.linkedin) && (
                <ChampsARemplir
                  className="mt-3"
                  titre="Fondateur"
                  champs={[
                    ...(!fondateur.photo ? [["Photo", "PHOTO À AJOUTER"] as [string, string]] : []),
                    ...(!fondateur.linkedin ? [["Me suivre sur LinkedIn", "URL LINKEDIN"] as [string, string]] : []),
                  ]}
                />
              )}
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
