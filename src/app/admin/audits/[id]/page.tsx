import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";
import { toolLabel } from "@/lib/constants";
import { buildPromptTemplate, PROMPT_FOOTER } from "@/lib/prompts";
import { auditLink } from "@/lib/email";
import { formatDate } from "@/lib/client-data";
import type { Audit } from "@/lib/types";
import { CopyButton } from "@/components/CopyButton";
import { AnalyzeButton } from "@/components/AnalyzeButton";
import { saveAuditResult, saveDiagnostic } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Audit" };

const NOTICES: Record<string, string> = {
  enregistre: "Brouillon enregistré.",
  publie: "Résultat publié. Envoie le lien au client (bouton Copier ci-dessous).",
  envoye: "Résultat publié et e-mail envoyé.",
  "publie-sans-email": "Résultat publié, mais l'e-mail n'est pas parti (RESEND_API_KEY / EMAIL_FROM manquants ?). Envoie le lien à la main.",
  livre: "Diagnostic livré. Les 3 corrections sont dans l'espace du client.",
  "livre-envoye": "Diagnostic livré et e-mail envoyé.",
  "livre-sans-email": "Diagnostic livré, mais l'e-mail n'est pas parti. Envoie le lien à la main.",
};
const ERRORS: Record<string, string> = {
  incomplet: "Pour publier : score global, 3 problèmes et mini-prompt sont obligatoires.",
  "plan-incomplet": "Pour livrer : les 3 corrections du plan d'action sont obligatoires.",
};

function ScoreInput({ name, label, value }: { name: string; label: string; value: number | null }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} type="number" min={0} max={100} inputMode="numeric" defaultValue={value ?? ""} className="field" />
    </div>
  );
}

export default async function AdminAudit(props: PageProps<"/admin/audits/[id]">) {
  await requireAdmin();
  const { id } = await props.params;
  const sp = await props.searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await db().from("audits").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const a = data as Audit;

  const link = auditLink(a.id, a.access_token);
  const p = [0, 1, 2].map((i) => a.problems?.[i] ?? { titre: "", explication: "" });
  const plan = [0, 1, 2].map((i) => a.action_plan?.[i] ?? { titre: "", pourquoi: "", prompt: "" });
  const miniDefault = a.mini_prompt || buildPromptTemplate(a.url, p[0].titre || "[problème n°1]", p[0].explication);
  const notice = typeof sp.ok === "string" ? NOTICES[sp.ok] : null;
  const err = typeof sp.erreur === "string" ? ERRORS[sp.erreur] : null;

  const numbers: [string, number | null][] = [
    ["Visites", a.visits],
    ["Inscriptions", a.signups],
    ["Écrans de paiement", a.checkouts],
    ["Ventes", a.sales],
  ];

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <Link href="/admin/audits" className="text-sm text-muted hover:text-ink">← Audits</Link>
        <h1 className="mt-2 break-all text-2xl sm:text-3xl">{a.url}</h1>
        <p className="mt-1 text-muted">
          {formatDate(a.created_at)} · {toolLabel(a.tool)} · {a.status === "termine" ? "Publié" : "⏳ En attente"} ·{" "}
          {a.paid ? `✅ Payé (diagnostic : ${a.diagnostic_status})` : "Non payé"}
        </p>
      </div>

      {notice && <p role="status" className="rounded-[8px] bg-accent-soft p-4 text-sm">{notice}</p>}
      {err && <p role="alert" className="rounded-[8px] border border-danger/30 bg-[#fef3f2] p-4 text-sm text-danger">{err}</p>}
      {a.status !== "termine" && a.analysis_error && (
        <p role="alert" className="rounded-[8px] border border-danger/30 bg-[#fef3f2] p-4 text-sm text-danger">
          L&apos;analyse automatique a échoué : {a.analysis_error}. Le client voit « on termine ton audit à la main » : remplis et publie ci-dessous.
        </p>
      )}

      <section className="card p-5 sm:p-6" aria-labelledby="reponses">
        <h2 id="reponses" className="text-lg">Réponses du formulaire</h2>
        <dl className="mt-4 grid gap-x-6 gap-y-3 text-[15px] sm:grid-cols-2">
          <div><dt className="text-muted">E-mail</dt><dd className="break-all">{a.email}{a.marketing_opt_in ? " · accepte les conseils" : ""}</dd></div>
          <div><dt className="text-muted">Site</dt><dd><a href={a.url} target="_blank" rel="noopener noreferrer" className="link break-all">{a.url}</a></dd></div>
          <div className="sm:col-span-2"><dt className="text-muted">Cible</dt><dd>{a.target}</dd></div>
          <div><dt className="text-muted">Prix</dt><dd>{a.offer_price}</dd></div>
          <div><dt className="text-muted">Budget pub (30 j)</dt><dd>{a.ad_budget ?? "—"}</dd></div>
          {numbers.map(([l, v]) => (
            <div key={l}><dt className="text-muted">{l} (30 j)</dt><dd className="tabular-nums">{v ?? "—"}</dd></div>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <span className="text-sm text-muted">Lien privé du client :</span>
          <CopyButton text={link} label="Copier le lien" />
          <Link href={`/audit/resultat/${a.id}`} className="btn-ghost min-h-9 text-sm">Voir la page</Link>
        </div>
      </section>

      {/* key : remonte le formulaire quand l'analyse IA a pré-rempli les champs */}
      <form key={`${a.score}-${a.mini_prompt?.length ?? 0}`} action={saveAuditResult} className="card space-y-6 p-5 sm:p-6" aria-labelledby="express">
        <input type="hidden" name="id" value={a.id} />
        <h2 id="express" className="text-lg">1. Audit express</h2>
        {process.env.ANTHROPIC_API_KEY && <AnalyzeButton auditId={a.id} />}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <ScoreInput name="score" label="Score /100" value={a.score} />
          <ScoreInput name="score_message" label="Message" value={a.score_message} />
          <ScoreInput name="score_confiance" label="Confiance" value={a.score_confiance} />
          <ScoreInput name="score_action" label="Action" value={a.score_action} />
          <ScoreInput name="score_mobile" label="Mobile" value={a.score_mobile} />
        </div>
        {p.map((pb, i) => (
          <fieldset key={i} className="space-y-2">
            <legend className="label">Problème n°{i + 1}</legend>
            <input name={`p${i + 1}_titre`} aria-label={`Titre du problème ${i + 1}`} defaultValue={pb.titre} placeholder="Titre court" className="field" />
            <input name={`p${i + 1}_explication`} aria-label={`Explication du problème ${i + 1}`} defaultValue={pb.explication} placeholder="Explication en une phrase" className="field" />
          </fieldset>
        ))}
        <div>
          <label htmlFor="mini_prompt" className="label">Mini-prompt pour le problème n°1</label>
          <textarea id="mini_prompt" name="mini_prompt" defaultValue={miniDefault} rows={10} className="field py-3 font-mono text-[13px]" />
          <p className="hint mt-1">
            Écris-le sans nommer d&apos;outil : le client choisit le sien (Lovable, Claude Code, Cursor…) au moment de copier le
            prompt, et l&apos;entrée en matière s&apos;ajoute toute seule. « {PROMPT_FOOTER} » est ajouté à la fin s&apos;il manque.
          </p>
        </div>
        <label className="flex items-center gap-2 text-[15px]">
          <input type="checkbox" name="envoyer_email" value="1" defaultChecked={!a.result_emailed_at} className="h-4 w-4" />
          Envoyer l&apos;e-mail au client en publiant (si Resend est configuré)
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="submit" name="publier" value="0" className="btn-secondary">Enregistrer le brouillon</button>
          <button type="submit" name="publier" value="1" className="btn-primary">{a.status === "termine" ? "Mettre à jour le résultat publié" : "Publier le résultat"}</button>
        </div>
      </form>

      <form action={saveDiagnostic} className="card space-y-6 p-5 sm:p-6" aria-labelledby="diag">
        <input type="hidden" name="id" value={a.id} />
        <h2 id="diag" className="text-lg">2. Diagnostic complet {a.paid ? "" : "(non payé)"}</h2>
        <div>
          <label htmlFor="leakiest_step" className="label">Étape qui fuit le plus</label>
          <input id="leakiest_step" name="leakiest_step" defaultValue={a.leakiest_step ?? ""} placeholder="Ex. : Visites → Inscriptions (96 % partent)" className="field" />
        </div>
        <div>
          <label htmlFor="funnel_analysis" className="label">Analyse de l&apos;entonnoir</label>
          <textarea id="funnel_analysis" name="funnel_analysis" defaultValue={a.funnel_analysis ?? ""} rows={5} className="field py-3" />
        </div>
        {plan.map((it, i) => (
          <fieldset key={i} className="space-y-2">
            <legend className="label">Correction n°{i + 1}</legend>
            <input name={`a${i + 1}_titre`} aria-label={`Titre de la correction ${i + 1}`} defaultValue={it.titre} placeholder="Titre" className="field" />
            <input name={`a${i + 1}_pourquoi`} aria-label={`Pourquoi la correction ${i + 1}`} defaultValue={it.pourquoi} placeholder="Pourquoi (une phrase)" className="field" />
            <textarea
              name={`a${i + 1}_prompt`}
              aria-label={`Prompt de la correction ${i + 1}`}
              defaultValue={it.prompt || buildPromptTemplate(a.url, it.titre || `[correction n°${i + 1}]`)}
              rows={7}
              className="field py-3 font-mono text-[13px]"
            />
          </fieldset>
        ))}
        <div>
          <label htmlFor="full_prompt" className="label">Prompt complet</label>
          <textarea id="full_prompt" name="full_prompt" defaultValue={a.full_prompt ?? ""} rows={10} className="field py-3 font-mono text-[13px]" />
        </div>
        <label className="flex items-center gap-2 text-[15px]">
          <input type="checkbox" name="envoyer_email" value="1" defaultChecked className="h-4 w-4" />
          Envoyer l&apos;e-mail au client en livrant (si Resend est configuré)
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="submit" name="livrer" value="0" className="btn-secondary">Enregistrer le brouillon</button>
          <button type="submit" name="livrer" value="1" className="btn-primary">{a.diagnostic_status === "livre" ? "Mettre à jour le diagnostic" : "Livrer le diagnostic"}</button>
        </div>
      </form>
    </div>
  );
}
