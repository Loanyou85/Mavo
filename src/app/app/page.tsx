import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getAudits, getFixes, getFunnel, getSubscription, isActive } from "@/lib/client-data";
import { ScoreRing, SubScores } from "@/components/ScoreRing";
import { PromptBlock } from "@/components/CopyButton";
import { leakiestStep } from "@/components/FunnelBars";
import { finalizePrompt } from "@/lib/prompts";
import { displayHost } from "@/lib/validation";
import { toggleFix } from "@/app/app/actions";

export default async function AppHome() {
  const user = await requireUser("/app");
  const [audits, fixes, funnel, sub] = await Promise.all([
    getAudits(user.email),
    getFixes(user.email),
    getFunnel(user.id),
    getSubscription(user.email),
  ]);

  const latest = audits.find((a) => a.status === "termine" && a.score !== null) ?? null;
  const pending = audits.find((a) => a.status === "en_attente") ?? null;
  const weekly = fixes.find((f) => !f.done) ?? null;

  const lastWeek = funnel.at(-1);
  const source = lastWeek ?? latest ?? pending;
  const leak = source
    ? leakiestStep([
        { label: "Visites", value: source.visits },
        { label: "Inscriptions", value: source.signups },
        { label: "Écrans de paiement", value: source.checkouts },
        { label: "Ventes", value: source.sales },
      ])
    : null;

  if (audits.length === 0) {
    return (
      <div className="max-w-xl">
        <h1 className="text-3xl">Bienvenue 👋</h1>
        <p className="mt-3 text-muted">
          Aucun audit n&apos;est lié à cette adresse pour l&apos;instant. Lance ton audit gratuit avec la même adresse e-mail.
        </p>
        <Link href="/audit" className="btn-primary mt-6">Lancer mon audit gratuit</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="card p-5 sm:p-6" aria-labelledby="score">
        <h2 id="score" className="text-lg">📊 Score actuel</h2>
        {latest ? (
          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
            <ScoreRing score={latest.score!} size={116} />
            <div className="w-full">
              <p className="mb-3 text-sm text-muted">{displayHost(latest.url)}</p>
              <SubScores
                items={[
                  { label: "Message", value: latest.score_message ?? 0 },
                  { label: "Confiance", value: latest.score_confiance ?? 0 },
                  { label: "Action", value: latest.score_action ?? 0 },
                  { label: "Mobile", value: latest.score_mobile ?? 0 },
                ]}
              />
            </div>
          </div>
        ) : (
          <p className="mt-3 text-muted">⏳ Ton audit est en cours, tu le reçois par e-mail sous 24 h.</p>
        )}
      </section>

      <section className="card p-5 sm:p-6" aria-labelledby="fuite">
        <h2 id="fuite" className="text-lg">🕳️ Étape qui fuit le plus</h2>
        {latest?.leakiest_step ? (
          <p className="mt-4 text-xl font-semibold leading-snug">{latest.leakiest_step}</p>
        ) : leak ? (
          <>
            <p className="mt-4 text-xl font-semibold leading-snug">
              {leak.from} → {leak.to}
            </p>
            <p className="mt-1 text-muted">
              Seulement {(Math.round(leak.rate * 1000) / 10).toLocaleString("fr-FR")} % passent à l&apos;étape suivante
              {lastWeek ? " (dernière semaine saisie)." : " (chiffres de ton audit)."}
            </p>
          </>
        ) : (
          <p className="mt-4 text-muted">Pas encore assez de chiffres.</p>
        )}
        <Link href="/app/entonnoir" className="link mt-4 inline-block text-sm">
          Mettre à jour mon entonnoir
        </Link>
      </section>

      <section className="card p-5 sm:p-6 lg:col-span-2" aria-labelledby="semaine">
        <h2 id="semaine" className="text-lg">🛠️ Ta correction de la semaine</h2>
        {weekly ? (
          <div className="mt-4">
            <p className="text-xl font-semibold">{weekly.title}</p>
            {weekly.why && <p className="mt-1 text-muted">{weekly.why}</p>}
            <div className="mt-4">
              <PromptBlock text={finalizePrompt(weekly.prompt)} />
            </div>
            <form action={toggleFix} className="mt-4">
              <input type="hidden" name="id" value={weekly.id} />
              <input type="hidden" name="done" value="1" />
              <button type="submit" className="btn-secondary">☑︎ J&apos;ai fait cette correction</button>
            </form>
          </div>
        ) : isActive(sub) ? (
          <p className="mt-3 text-muted">Ta prochaine correction arrive cette semaine. Elle apparaîtra ici.</p>
        ) : fixes.length > 0 ? (
          <p className="mt-3 text-muted">Toutes tes corrections sont faites. Bravo.</p>
        ) : (
          <div className="mt-3">
            <p className="text-muted">
              Avec le suivi, tu reçois chaque semaine une nouvelle correction et son prompt, et ton entonnoir est mis à jour.
            </p>
            <Link href="/tarifs" className="btn-primary mt-4">Découvrir le suivi — 24 €/mois</Link>
          </div>
        )}
      </section>
    </div>
  );
}
