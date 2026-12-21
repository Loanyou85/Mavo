import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/supabase/admin";
import { stripe } from "@/lib/stripe";
import { auditAccess } from "@/lib/audit-access";
import { finalizePrompt } from "@/lib/prompts";
import { displayHost } from "@/lib/validation";
import { hasFreeAccess, siteUrl } from "@/lib/env";
import type { Audit } from "@/lib/types";
import { ScoreRing, SubScores } from "@/components/ScoreRing";
import { ToolPicker, ToolPrompt } from "@/components/ToolPrompt";
import { CheckoutButton } from "@/components/CheckoutButton";
import { ShareButton } from "@/components/ShareButton";
import { TrackOnMount } from "@/components/TrackOnMount";
import { FunnelBars } from "@/components/FunnelBars";
import { UrlForm } from "@/components/UrlForm";
import { AnalysisProgress } from "@/components/AnalysisProgress";
import { RetryAnalysis } from "@/components/RetryAnalysis";
import { ANALYSIS_TIMEOUT_MS, DIAGNOSTIC_ERROR_PREFIX, autoAnalysisEnabled } from "@/lib/analysis/run";
import { OFFERS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Résultat de l'audit",
  robots: { index: false, follow: false },
};

export default async function ResultPage(props: PageProps<"/audit/resultat/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const key = typeof sp.k === "string" ? sp.k : null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data } = await db().from("audits").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const audit = data as Audit;
  const access = await auditAccess(audit, key);

  if (!access) {
    return (
      <section className="container-page max-w-xl py-16">
        <span aria-hidden="true" className="text-3xl">🔒</span>
        <h1 className="mt-3 text-3xl">Ce rapport est privé</h1>
        <p className="mt-3 text-muted">
          Ouvre-le depuis l&apos;appareil où tu as lancé l&apos;audit, avec le lien reçu par e-mail, ou connecte-toi avec l&apos;adresse utilisée pour l&apos;audit.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href={`/connexion?next=/audit/resultat/${id}`} className="btn-primary">
            Me connecter
          </Link>
          <Link href="/audit" className="btn-secondary">
            Lancer un audit
          </Link>
        </div>
      </section>
    );
  }

  const host = displayHost(audit.url);
  const isOwner = access === "proprietaire" || access === "admin";
  const done = audit.status === "termine" && audit.score !== null;

  // ---------- Audit en attente ----------
  if (!done) {
    if (!isOwner) notFound();
    const startedAt = audit.analysis_started_at ?? audit.created_at;
    const analysing =
      autoAnalysisEnabled() && !audit.analysis_error && Date.now() - new Date(startedAt).getTime() < ANALYSIS_TIMEOUT_MS;

    if (analysing) {
      return (
        <section className="container-page max-w-2xl py-12 sm:py-16">
          <p className="eyebrow">Audit · {host}</p>
          <div className="card mt-4 p-6 sm:p-8">
            <h1 className="text-[28px] leading-tight sm:text-[34px]">Maavo analyse ton site…</h1>
            <p className="mt-3 text-muted">
              Reste sur cette page : ton score, tes 3 plus gros problèmes et le prompt pour corriger le premier
              s&apos;affichent ici dans moins d&apos;une minute.
            </p>
            <div className="mt-7">
              <AnalysisProgress startedAt={startedAt} withScreens />
            </div>
          </div>
        </section>
      );
    }

    // Analyse ratée (ou trop longue) : tout se règle sur la page, jamais par e-mail.
    if (autoAnalysisEnabled()) {
      const lienRefuse = /Adresse refusée|Protocole refusé|Port refusé|ENOTFOUND|getaddrinfo/i.test(audit.analysis_error ?? "");
      return (
        <section className="container-page max-w-2xl py-12 sm:py-16">
          <p className="eyebrow">Audit · {host}</p>
          <div className="card mt-4 p-6 sm:p-8">
            <span aria-hidden="true" className="text-3xl">🔄</span>
            <h1 className="mt-3 text-[28px] leading-tight sm:text-[34px]">
              {lienRefuse ? "On n'arrive pas à ouvrir ce lien." : "L'analyse a pris plus de temps que prévu."}
            </h1>
            <p className="mt-3 text-muted">
              {lienRefuse
                ? `Vérifie que ${host} s'ouvre bien dans ton navigateur, puis relance l'analyse. Si le lien est faux, refais l'audit avec la bonne adresse.`
                : "Ton site a mis trop de temps à répondre. Relance l'analyse : ton résultat s'affichera ici, sur cette page, dans environ une minute."}
            </p>
            <div className="mt-6 flex flex-wrap items-start gap-3">
              <RetryAnalysis auditId={audit.id} accessKey={key ?? undefined} />
              <Link href="/audit" className="btn-secondary">
                Refaire l&apos;audit avec un autre lien
              </Link>
            </div>
          </div>
          {access === "admin" && (
            <p className="mt-4 text-sm">
              Erreur : {audit.analysis_error ?? "délai dépassé"} ·{" "}
              <Link className="link" href={`/admin/audits/${audit.id}`}>Remplir ce résultat (admin)</Link>
            </p>
          )}
        </section>
      );
    }

    return (
      <section className="container-page max-w-2xl py-12 sm:py-16">
        <p className="eyebrow">Audit · {host}</p>
        <div className="card mt-4 p-6 sm:p-8">
          <span aria-hidden="true" className="text-3xl">🛠️</span>
          <h1 className="mt-3 text-[28px] leading-tight sm:text-[34px]">
            On termine ton audit à la main. Il s&apos;affiche ici sous 24&nbsp;h.
          </h1>
          <p className="mt-3 text-muted">
            {autoAnalysisEnabled()
              ? "L'analyse automatique n'a pas pu lire ton site jusqu'au bout, alors on s'en occupe nous-mêmes. "
              : ""}
            Garde cette page dans tes favoris : ton score, tes 3 plus gros problèmes et le prompt apparaîtront ici. On
            t&apos;envoie aussi le lien à <strong className="text-ink">{audit.email}</strong> pour la retrouver facilement.
          </p>
          <div className="mt-6 block-soft p-4 text-[15px]">
            <p className="font-semibold">Pour le retrouver partout</p>
            <p className="mt-1 text-muted">
              Crée ton espace avec la même adresse e-mail : ton rapport y apparaîtra dès qu&apos;il est prêt.
            </p>
            <Link href="/connexion?next=/app/rapports" className="btn-secondary mt-3">
              Créer mon espace
            </Link>
          </div>
        </div>
        {access === "admin" && (
          <p className="mt-4 text-sm">
            <Link className="link" href={`/admin/audits/${audit.id}`}>Remplir ce résultat (admin)</Link>
          </p>
        )}
      </section>
    );
  }

  const subScores = [
    { label: "Message", value: audit.score_message ?? 0 },
    { label: "Confiance", value: audit.score_confiance ?? 0 },
    { label: "Action", value: audit.score_action ?? 0 },
    { label: "Mobile", value: audit.score_mobile ?? 0 },
  ];
  const problems = (audit.problems ?? []).slice(0, 3);
  const publicUrl = `${siteUrl}/audit/resultat/${audit.id}`;

  // ---------- Audit express payant (2,99 €) ----------
  // Débloqué par le webhook Stripe ; au retour du paiement, on vérifie aussi la session directement
  // (le webhook peut arriver une seconde après le client).
  let unlocked = audit.express_paid || audit.paid || hasFreeAccess(audit.email) || access === "admin";
  const paiement = typeof sp.paiement === "string" ? sp.paiement : null;
  if (!unlocked && paiement && /^cs_[A-Za-z0-9_]{10,255}$/.test(paiement)) {
    try {
      const s = await stripe().checkout.sessions.retrieve(paiement);
      if (s.payment_status === "paid" && s.metadata?.audit_id === audit.id) {
        await db().from("audits").update({ express_paid: true }).eq("id", audit.id);
        unlocked = true;
      }
    } catch (e) {
      console.error("Vérification du paiement de l'audit express", (e as Error).message);
    }
  }

  // ---------- Vue publique (après « Partager mon score ») ----------
  if (!isOwner && !unlocked) notFound();
  if (!isOwner) {
    return (
      <section className="container-page max-w-3xl py-12 sm:py-16">
        <p className="eyebrow">Score Maavo · {host}</p>
        <div className="card mt-4 grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:p-8">
          <ScoreRing score={audit.score!} />
          <SubScores items={subScores} />
        </div>
        <h2 className="mt-10 text-2xl">Les 3 plus gros problèmes</h2>
        <ol className="mt-4 space-y-3">
          {problems.map((p, i) => (
            <li key={i} className="card p-4">
              <p className="font-semibold">{i + 1}. {p.titre}</p>
              <p className="mt-1 text-[15px] text-muted">{p.explication}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 block-soft p-6 sm:p-8">
          <h2 className="text-2xl">Et ton site, il est à combien ?</h2>
          <p className="mt-2 text-muted">Audit express à 2,99 €, résultat en une minute.</p>
          <div className="mt-5">
            <UrlForm />
          </div>
        </div>
      </section>
    );
  }

  // ---------- Vue propriétaire, audit pas encore payé : aperçu verrouillé ----------
  // Rien du vrai résultat n'est envoyé au navigateur (les flous ne cachent que des textes génériques).
  if (!unlocked) {
    return (
      <article className="container-page max-w-3xl py-10 sm:py-14">
        <p className="eyebrow">Audit · {host}</p>
        <h1 className="mt-2 text-[32px] leading-tight sm:text-[44px]">Ton audit est prêt.</h1>
        <p className="mt-3 text-lg text-muted">
          Maavo a analysé ton site et trouvé <strong className="text-ink">3 problèmes qui te coûtent des ventes</strong>, avec le
          prompt pour corriger le plus coûteux.
        </p>

        <div className="relative mt-8">
          <div aria-hidden="true" className="pointer-events-none select-none blur-[7px]">
            <div className="card grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:p-8">
              <ScoreRing score={50} />
              <SubScores
                items={[
                  { label: "Message", value: 50 },
                  { label: "Confiance", value: 50 },
                  { label: "Action", value: 50 },
                  { label: "Mobile", value: 50 },
                ]}
              />
            </div>
            <ol className="mt-5 space-y-3">
              {[
                "Le visiteur ne comprend pas assez vite ce que tu vends",
                "Ton bouton principal se perd dans la page",
                "Rien ne rassure avant de payer",
              ].map((t, i) => (
                <li key={i} className="card flex gap-4 p-4 sm:p-5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-block font-bold">{i + 1}</span>
                  <div>
                    <p className="font-semibold">{t}</p>
                    <p className="mt-1 text-[15px] text-muted">Explication détaillée du problème et de son impact sur tes ventes.</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-4">
            <div className="card w-full max-w-md bg-white p-6 text-center shadow-xl sm:p-8">
              <span aria-hidden="true" className="text-3xl">🔒</span>
              <h2 className="mt-2 text-2xl">Débloque ton verdict</h2>
              <ul className="mt-4 space-y-1.5 text-left text-[15px]">
                <li>✓ Ton score sur 100 et tes 4 sous-notes</li>
                <li>✓ Tes 3 plus gros problèmes, classés par impact</li>
                <li>✓ Le prompt prêt à coller pour corriger le n°1</li>
              </ul>
              <div className="mt-6">
                <CheckoutButton plan="audit_express" auditId={audit.id} accessKey={key ?? undefined}>
                  Voir mon audit — 2,99&nbsp;€
                </CheckoutButton>
              </div>
              <p className="mt-3 text-xs text-muted">Paiement unique, sans abonnement. Carte, Apple Pay ou Google Pay.</p>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-muted">
          Tu veux aller plus loin ? Le <strong className="text-ink">diagnostic complet</strong> (79&nbsp;€) inclut cet audit,
          l&apos;analyse de ton entonnoir et un plan en 3 corrections.
        </p>
        <div className="mx-auto mt-3 max-w-xs">
          <CheckoutButton plan="diagnostic" auditId={audit.id} accessKey={key ?? undefined} className="btn-secondary w-full">
            Prendre le diagnostic complet — 79&nbsp;€
          </CheckoutButton>
        </div>
      </article>
    );
  }

  // ---------- Vue propriétaire ----------
  const miniPrompt = finalizePrompt(audit.mini_prompt);
  const diagDelivered = audit.diagnostic_status === "livre";
  const offert = hasFreeAccess(audit.email);
  const diagPending = audit.diagnostic_status === "en_attente" || (offert && !diagDelivered);
  // Diagnostic en cours d'écriture par l'IA : on affiche la progression tant que ça reste plausible (6 min max).
  let diagStartedAt: string | null = null;
  if (diagPending && autoAnalysisEnabled() && !audit.analysis_error?.startsWith(DIAGNOSTIC_ERROR_PREFIX)) {
    const { data: pay } = await db()
      .from("payments")
      .select("created_at")
      .eq("audit_id", audit.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    const paidAt = (pay?.created_at as string | undefined) ?? audit.completed_at ?? audit.created_at;
    const retryAt = audit.analysis_started_at;
    const start = retryAt && new Date(retryAt) > new Date(paidAt) ? retryAt : paidAt;
    if (Date.now() - new Date(start).getTime() < 6 * 60_000) diagStartedAt = start;
  }
  const hasNumbers = [audit.visits, audit.signups, audit.checkouts, audit.sales].some((v) => v !== null);

  return (
    <article className="container-page max-w-3xl py-10 sm:py-14">
      {access === "proprietaire" && <TrackOnMount name="resultat_affiche" />}
      <p className="eyebrow">Audit · {host}</p>
      <h1 className="mt-2 text-[32px] leading-tight sm:text-[44px]">Ton score : {audit.score}/100</h1>

      <div className="card mt-6 grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:p-8">
        <ScoreRing score={audit.score!} />
        <SubScores items={subScores} />
      </div>

      <div className="mt-5">
        <ShareButton auditId={audit.id} accessKey={key ?? undefined} initialPublic={audit.is_public} publicUrl={publicUrl} />
      </div>

      <section className="mt-12" aria-labelledby="problemes">
        <h2 id="problemes" className="text-2xl sm:text-3xl">🚧 Tes 3 plus gros problèmes</h2>
        <ol className="mt-5 space-y-3">
          {problems.map((p, i) => (
            <li key={i} className="card flex gap-4 p-4 sm:p-5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-block font-bold tabular-nums">{i + 1}</span>
              <div>
                <p className="font-semibold">{p.titre}</p>
                <p className="mt-1 text-[15px] text-muted">{p.explication}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {miniPrompt && (
        <section className="mt-12" aria-labelledby="prompt">
          <h2 id="prompt" className="text-2xl sm:text-3xl">🪄 Corrige le problème n°1</h2>
          <p className="mt-2 text-muted">Choisis ton outil : le prompt est écrit pour lui. Copie-le et colle-le.</p>
          <div className="mt-5">
            <ToolPrompt text={miniPrompt} title="Prompt" fallback={audit.tool} />
          </div>
        </section>
      )}

      {/* Diagnostic complet */}
      {diagDelivered ? (
        <section className="mt-14" aria-labelledby="diag">
          <h2 id="diag" className="text-2xl sm:text-3xl">📋 Ton diagnostic complet</h2>
          {hasNumbers && (
            <div className="card mt-5 p-5 sm:p-6">
              <h3 className="mb-4 text-lg">Ton entonnoir · 30 jours</h3>
              <FunnelBars
                steps={[
                  { label: "Visites", value: audit.visits },
                  { label: "Inscriptions", value: audit.signups },
                  { label: "Écrans de paiement", value: audit.checkouts },
                  { label: "Ventes", value: audit.sales },
                ]}
              />
            </div>
          )}
          {audit.leakiest_step && (
            <p className="mt-5 block-soft p-4">
              <strong>Étape qui fuit le plus :</strong> {audit.leakiest_step}
            </p>
          )}
          {audit.funnel_analysis && <p className="mt-5 whitespace-pre-line leading-relaxed">{audit.funnel_analysis}</p>}
          <h3 className="mt-10 text-xl">Plan d&apos;action en 3 corrections</h3>
          <div className="mt-4">
            <ToolPicker fallback={audit.tool} />
          </div>
          <ol className="mt-4 space-y-6">
            {(audit.action_plan ?? []).map((a, i) => (
              <li key={i} className="card p-5">
                <p className="font-semibold">{i + 1}. {a.titre}</p>
                {a.pourquoi && <p className="mt-1 text-[15px] text-muted">{a.pourquoi}</p>}
                {a.prompt && (
                  <div className="mt-4">
                    <ToolPrompt text={a.prompt} title={`Correction ${i + 1}`} fallback={audit.tool} chooser={false} />
                  </div>
                )}
              </li>
            ))}
          </ol>
          {audit.full_prompt && (
            <div className="mt-8">
              <ToolPrompt text={audit.full_prompt} title="Prompt complet" fallback={audit.tool} chooser={false} />
            </div>
          )}
        </section>
      ) : diagPending && diagStartedAt ? (
        <section className="card mt-14 p-6 sm:p-8">
          <span aria-hidden="true" className="text-2xl">✅</span>
          <h2 className="mt-2 text-xl">Diagnostic complet : {offert ? "inclus dans ton accès offert" : "paiement reçu"}</h2>
          <p className="mt-2 text-muted">
            Maavo écrit ton analyse d&apos;entonnoir, ton plan d&apos;action et le prompt complet. Reste sur cette page : tout
            s&apos;affiche ici dans une à deux minutes.
          </p>
          <div className="mt-6">
            <AnalysisProgress
              startedAt={diagStartedAt}
              label="Progression du diagnostic"
              steps={[
                { at: 0, label: "Relecture de ton site et de ton audit" },
                { at: 10, label: "Analyse de ton entonnoir, étape par étape" },
                { at: 35, label: "Choix des 3 corrections les plus rentables" },
                { at: 60, label: "Écriture des prompts" },
              ]}
            />
          </div>
        </section>
      ) : diagPending ? (
        <section className="card mt-14 p-6" aria-live="polite">
          <span aria-hidden="true" className="text-2xl">✅</span>
          <h2 className="mt-2 text-xl">Diagnostic complet : {offert ? "inclus dans ton accès offert" : "paiement reçu"}</h2>
          <p className="mt-2 text-muted">
            On prépare ton analyse d&apos;entonnoir, ton plan d&apos;action et le prompt complet.
            {" La rédaction a pris plus de temps que prévu : relance-la, il s'affichera ici dans une à deux minutes."}
          </p>
          {autoAnalysisEnabled() && (
            <div className="mt-5">
              <RetryAnalysis auditId={audit.id} accessKey={key ?? undefined} label="Relancer le diagnostic" />
            </div>
          )}
        </section>
      ) : (
        <section className="mt-16" aria-labelledby="suite">
          <p className="eyebrow">Et maintenant ?</p>
          <h2 id="suite" className="mt-1 text-2xl sm:text-3xl">Le prompt règle ton problème n°1. Voici la suite.</h2>
          {problems.length > 1 && (
            <div className="mt-4 block-soft p-4 text-[15px]">
              <p className="font-semibold">Encore à corriger après ça :</p>
              <ul className="mt-2 space-y-1">
                {problems.slice(1).map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <span aria-hidden="true" className="text-muted">{i + 2}.</span>
                    {p.titre}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-muted">
                {hasNumbers
                  ? "Et avec tes chiffres, on peut voir à quelle étape tu perds le plus de visiteurs."
                  : "Et on n'a pas encore regardé à quelle étape tu perds tes visiteurs."}
              </p>
            </div>
          )}

          <div className="mt-6 grid gap-4 md:grid-cols-2 md:items-stretch">
            <div className="card relative flex flex-col border-2 border-accent p-6">
              <span className="absolute -top-3 left-6 rounded-full bg-accent-ink px-2.5 py-0.5 text-xs font-semibold text-white">
                La suite logique
              </span>
              <h3 className="text-lg">{OFFERS.diagnostic.nom}</h3>
              <p className="mt-1 text-[15px] text-muted">Pour corriger tes 3 problèmes d&apos;un coup.</p>
              <p className="mt-3">
                <span className="text-3xl font-bold tracking-tight">{OFFERS.diagnostic.prix}</span>{" "}
                <span className="text-muted">{OFFERS.diagnostic.detail}</span>
              </p>
              <ul className="mt-4 space-y-2 text-[15px]">
                {OFFERS.diagnostic.points.slice(1).map((pt) => (
                  <li key={pt} className="flex gap-2.5">
                    <span aria-hidden="true" className="text-accent-ink">✓</span>
                    {pt}
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-[8px] bg-block px-3 py-2 text-sm">🛡️ {OFFERS.diagnostic.garantie}</p>
              <div className="mt-auto pt-6">
                <CheckoutButton plan="diagnostic" auditId={audit.id} accessKey={key ?? undefined}>
                  Obtenir mon diagnostic — 79 €
                </CheckoutButton>
              </div>
            </div>

            <div className="card flex flex-col p-6">
              <h3 className="text-lg">{OFFERS.suivi.nom}</h3>
              <p className="mt-1 text-[15px] text-muted">Pour progresser chaque semaine, sans y penser.</p>
              <p className="mt-3">
                <span className="text-3xl font-bold tracking-tight">{OFFERS.suivi.prix}</span>{" "}
                <span className="text-muted">{OFFERS.suivi.detail}</span>
              </p>
              <ul className="mt-4 space-y-2 text-[15px]">
                {OFFERS.suivi.points.map((pt) => (
                  <li key={pt} className="flex gap-2.5">
                    <span aria-hidden="true" className="text-accent-ink">✓</span>
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="mt-auto space-y-2 pt-6">
                <CheckoutButton plan="suivi_mensuel" auditId={audit.id} accessKey={key ?? undefined} className="btn-secondary w-full">
                  Démarrer le suivi — 24 €/mois
                </CheckoutButton>
                <CheckoutButton plan="suivi_annuel" auditId={audit.id} accessKey={key ?? undefined} className="btn-ghost w-full text-sm">
                  ou 199 €/an (soit 16,58 €/mois)
                </CheckoutButton>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-muted">
            Paiement sécurisé par Stripe · Carte, Apple Pay, Google Pay · Suivi sans engagement, résiliable en un clic
          </p>
        </section>
      )}

      {access === "admin" && (
        <p className="mt-8 text-sm">
          <Link className="link" href={`/admin/audits/${audit.id}`}>Modifier ce résultat (admin)</Link>
        </p>
      )}
    </article>
  );
}
