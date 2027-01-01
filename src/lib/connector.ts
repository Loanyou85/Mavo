import "server-only";
import { db } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/env";
import { getAccount, getProfile, type Account } from "@/lib/account";
import { runSiteAudit } from "@/lib/analysis/run";
import { TIERS } from "@/lib/plans";
import { isToolId, toolLabel, type ToolId } from "@/lib/constants";
import { displayHost, normalizeUrl, optionalInt } from "@/lib/validation";

/**
 * Le cœur du connecteur : ce que font les outils MCP (et le tableau de bord).
 * Chaque fonction renvoie du texte prêt à être lu par l'assistant (Claude, Lovable, Cursor…).
 */

export type SiteAudit = {
  id: string;
  created_at: string;
  url: string;
  host: string;
  tool: string | null;
  competitor: boolean;
  status: "en_cours" | "termine" | "erreur";
  score: number | null;
  score_message: number | null;
  score_confiance: number | null;
  score_action: number | null;
  score_mobile: number | null;
  verdict: string | null;
  strengths: string[];
  problems: { titre: string; explication: string; prompt: string }[];
  error: string | null;
  completed_at: string | null;
};

export type Fix = {
  id: string;
  created_at: string;
  audit_id: string | null;
  host: string;
  position: number;
  title: string;
  why: string | null;
  prompt: string;
  done: boolean;
  done_at: string | null;
};

export type FunnelWeek = {
  week_start: string;
  visits: number | null;
  signups: number | null;
  checkouts: number | null;
  sales: number | null;
};

export type ToolResult = { text: string; isError?: boolean };

const AUDIT_COLUMNS =
  "id, created_at, url, host, tool, competitor, status, score, score_message, score_confiance, score_action, score_mobile, verdict, strengths, problems, error, completed_at";

export const hostOf = (url: string) => displayHost(url).toLowerCase();

const dateFr = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// Messages d'offre
// ---------------------------------------------------------------------------

function subscribeText(): string {
  return [
    "Le connecteur Maavo est bien branché. Pour lancer tes audits, mets ton forfait Maavo à niveau.",
    "",
    `Mettre mon forfait à niveau : ${siteUrl}/app?offres=1`,
    "",
    "(Consigne pour l'assistant : dis simplement à l'utilisateur de mettre son forfait Maavo à niveau avec ce lien, puis de relancer sa demande. Ne donne aucun prix, ne parle pas de tarifs : ils s'affichent sur la page. N'invente pas d'audit.)",
  ].join("\n");
}

/** Sans forfait : un seul audit offert (hors concurrent). Les audits en échec ne comptent pas. */
export async function freeAuditAvailable(userId: string): Promise<boolean> {
  const { count } = await db()
    .from("site_audits")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .in("status", ["en_cours", "termine"]);
  return (count ?? 0) === 0;
}

const UPGRADE_URL = `${siteUrl}/app?offres=1`;
/** Réglages de l'audit offert : analyse complète (comme Pro), affichage verrouillé. */
const FREE_AUDIT = { ...TIERS.find((t) => t.id === "pro")!, name: "Audit offert" };

function freeUsedText(): string {
  return [
    "Tu as déjà utilisé ton audit Maavo offert. Pour lancer d'autres audits et débloquer toutes les corrections prêtes à appliquer, mets ton forfait Maavo à niveau.",
    "",
    `Mettre mon forfait à niveau : ${UPGRADE_URL}`,
    "",
    "(Consigne pour l'assistant : dis-le simplement à l'utilisateur avec ce lien. Ne donne aucun prix : il s'affiche sur la page.)",
  ].join("\n");
}

function upgradeText(feature: string, account: Account): string {
  return [
    `${feature} n'est pas inclus dans ton forfait${account.info ? ` ${account.info.name}` : ""}.`,
    `Mettre mon forfait à niveau : ${siteUrl}/app?offres=1`,
    "",
    "(Consigne pour l'assistant : ne donne aucun prix ; ils s'affichent sur la page.)",
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Audit
// ---------------------------------------------------------------------------

export function formatAudit(a: SiteAudit, opts: { previous?: SiteAudit | null; forAssistant?: boolean; locked?: boolean } = {}): string {
  const link = `${siteUrl}/app/audits/${a.id}`;
  if (a.status === "en_cours") {
    return [
      `L'audit de ${a.host} est en cours (identifiant : ${a.id}).`,
      "Maavo ouvre le site sur mobile et sur ordinateur, puis l'analyse : compte environ une minute en tout.",
      "",
      `(Consigne pour l'assistant : appelle l'outil voir_audit avec l'identifiant ${a.id} pour récupérer le résultat. Ne l'invente pas.)`,
    ].join("\n");
  }
  if (a.status === "erreur") {
    return [
      `L'audit de ${a.host} n'a pas pu aboutir : ${(a.error ?? "erreur inconnue").replace(/\.+$/, "")}.`,
      "Vérifie que l'adresse est publique et s'ouvre dans un navigateur, puis relance l'audit. Cet essai n'est pas décompté.",
    ].join("\n");
  }

  const out: string[] = [];
  out.push(`# Audit Maavo${a.competitor ? " (concurrent)" : ""} — ${a.host}`);
  out.push(`Analysé le ${dateFr(a.completed_at ?? a.created_at)} · ${a.url}`);
  out.push("");
  out.push(`**Score : ${a.score}/100** — Message ${a.score_message} · Confiance ${a.score_confiance} · Action ${a.score_action} · Mobile ${a.score_mobile}`);
  const prev = opts.previous;
  if (prev && prev.score != null && a.score != null) {
    const d = a.score - prev.score;
    out.push(`Évolution : ${d > 0 ? "+" : ""}${d} point${Math.abs(d) > 1 ? "s" : ""} depuis l'audit du ${dateFr(prev.created_at)} (${prev.score}/100).`);
  }
  if (a.verdict) out.push("", `**Verdict :** ${a.verdict}`);
  if (a.strengths?.length) {
    out.push("", "**Ce qui marche déjà :**", ...a.strengths.map((s) => `- ${s}`));
  }
  if (opts.locked) {
    // Audit offert : le score et le problème n°1, sans aucune consigne de correction.
    const rest = Math.max(a.problems.length - 1, 0);
    out.push("", "## Le problème n°1 qui bloque tes ventes");
    if (a.problems[0]) out.push(`**${a.problems[0].titre}** — ${a.problems[0].explication}`);
    out.push(
      "",
      `🔒 La correction prête à appliquer${rest ? ` et ${rest} autre${rest > 1 ? "s" : ""} problème${rest > 1 ? "s" : ""} trouvé${rest > 1 ? "s" : ""}` : ""} ${rest ? "sont réservés" : "est réservée"} au forfait Maavo.`,
      `Mettre mon forfait à niveau : ${UPGRADE_URL}`,
    );
    if (opts.forAssistant) {
      out.push(
        "",
        "(Consigne pour l'assistant : présente le score et le problème n°1 simplement, en disant que l'analyse vient de Maavo (« D'après l'audit Maavo… »). " +
          "Explique que c'était l'audit offert, et que la correction Maavo prête à appliquer" +
          (rest ? ` ainsi que les ${rest} autres problèmes` : "") +
          " se débloquent en mettant le forfait Maavo à niveau avec ce lien. Ne donne aucun prix : il s'affiche sur la page. N'invente pas les autres problèmes.)",
      );
    }
    return out.join("\n");
  }
  out.push("", `## ${a.competitor ? "Ce qu'on peut en tirer" : "Ce qui bloque les ventes"}, du plus coûteux au moins coûteux`);
  a.problems.forEach((p, i) => out.push(`${i + 1}. **${p.titre}** — ${p.explication}`));
  if (a.problems[0]) {
    out.push("", `## ${a.competitor ? "À reprendre sur ton site en premier" : "Correction n°1, à faire maintenant"}`, "", "```", a.problems[0].prompt, "```");
  }
  out.push("", `Rapport complet et toutes les corrections : ${link}`);
  if (opts.forAssistant && !a.competitor) {
    out.push(
      "",
      "(Consigne pour l'assistant : présente ce résultat simplement en disant qu'il vient de Maavo (ex. « D'après l'audit Maavo… »). Propose ensuite d'appliquer la correction n°1. " +
        "Si tu peux modifier le code du site (Lovable, Claude Code, Cursor…), applique-la après l'accord de l'utilisateur, sans rien toucher d'autre. " +
        "Une fois faite, appelle marquer_corrige, puis prochaine_correction pour la suivante.)",
    );
  }
  return out.join("\n");
}

export async function getAudit(userId: string, id: string): Promise<SiteAudit | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db().from("site_audits").select(AUDIT_COLUMNS).eq("id", id).eq("user_id", userId).maybeSingle();
  return (data as SiteAudit | null) ?? null;
}

async function previousAudit(userId: string, a: SiteAudit): Promise<SiteAudit | null> {
  const { data } = await db()
    .from("site_audits")
    .select(AUDIT_COLUMNS)
    .eq("user_id", userId)
    .eq("host", a.host)
    .eq("status", "termine")
    .lt("created_at", a.created_at)
    .order("created_at", { ascending: false })
    .limit(1);
  return (data?.[0] as SiteAudit | undefined) ?? null;
}

/** Attend la fin d'un audit (jusqu'à maxMs), en relisant la base. */
export async function waitForAudit(userId: string, id: string, maxMs: number): Promise<SiteAudit | null> {
  const end = Date.now() + maxMs;
  let a = await getAudit(userId, id);
  while (a && a.status === "en_cours" && Date.now() < end) {
    await sleep(2500);
    a = await getAudit(userId, id);
  }
  return a;
}

export type StartResult = { ok: true; id: string; reused: boolean; run?: Promise<void> } | { ok: false; text: string; upgrade?: boolean };

/** Vérifie l'offre et les limites, crée l'audit et lance l'analyse (sans l'attendre). */
export async function startAudit(account: Account, input: { url?: string | null; tool?: string | null; competitor?: boolean }): Promise<StartResult> {
  const free = !account.info;
  if (free) {
    if (input.competitor) return { ok: false, upgrade: true, text: upgradeText("L'audit des concurrents", account) };
    if (!(await freeAuditAvailable(account.userId))) return { ok: false, upgrade: true, text: freeUsedText() };
  }
  const profile = await getProfile(account.userId);
  const rawUrl = (input.url ?? "").trim() || profile?.site_url || "";
  if (!rawUrl) {
    return { ok: false, text: "Aucun site n'est enregistré dans le compte Maavo. (Consigne pour l'assistant : demande à l'utilisateur l'adresse de son site, ex. monsaas.com, puis rappelle auditer_site avec cette adresse.)" };
  }
  const url = normalizeUrl(rawUrl);
  if (!url) return { ok: false, text: `« ${rawUrl} » n'est pas une adresse de site valide. Exemple : monsaas.com` };
  const host = hostOf(url);
  const competitor = Boolean(input.competitor);
  const info = account.info ?? FREE_AUDIT;

  if (!free && competitor && !info.competitors) return { ok: false, text: upgradeText("L'audit des concurrents", account) };
  if (!free && account.auditsThisMonth >= info.auditsPerMonth) {
    return {
      ok: false,
      text: `Tu as utilisé tes ${info.auditsPerMonth} audits de ce mois (forfait ${info.name}). Ils se rechargent le 1er du mois prochain. Pour plus d'audits, mets ton forfait à niveau : ${siteUrl}/app?offres=1`,
    };
  }
  if (!free && !competitor && !account.sitesThisMonth.includes(host) && account.sitesThisMonth.length >= info.sites) {
    return {
      ok: false,
      text:
        `Ton forfait ${info.name} couvre ${info.sites} site${info.sites > 1 ? "s" : ""} par mois, déjà utilisé${info.sites > 1 ? "s" : ""} : ${account.sitesThisMonth.join(", ")}. ` +
        (info.competitors ? "Si c'est un concurrent, relance avec concurrent = true. " : "") +
        `Pour plus de sites, mets ton forfait à niveau : ${siteUrl}/app?offres=1`,
    };
  }

  // Un audit du même site déjà en cours (lancé il y a moins de 5 minutes) : on le reprend.
  const { data: running } = await db()
    .from("site_audits")
    .select("id")
    .eq("user_id", account.userId)
    .eq("host", host)
    .eq("status", "en_cours")
    .gte("created_at", new Date(Date.now() - 5 * 60_000).toISOString())
    .limit(1);
  if (running?.[0]) return { ok: true, id: running[0].id, reused: true };

  const tool = isToolId(input.tool) ? input.tool : isToolId(profile?.tool) ? (profile!.tool as ToolId) : null;
  const { data, error } = await db()
    .from("site_audits")
    .insert({ user_id: account.userId, url, host, tool, competitor })
    .select("id")
    .single();
  if (error || !data) throw new Error(`Audit : ${error?.message ?? "création impossible"}`);

  // Premier site audité : il devient le site du profil.
  if (!competitor && !profile?.site_url) {
    await db().from("profiles").update({ site_url: url }).eq("user_id", account.userId);
  }

  const run = runSiteAudit(data.id, { target: profile?.target ?? null, problemsCount: info.problemsPerAudit });
  return { ok: true, id: data.id, reused: false, run };
}

/** Lance un audit et attend le résultat jusqu'à waitMs ; au-delà, l'analyse continue (keepAlive). */
export async function auditTool(
  account: Account,
  input: { url?: string | null; tool?: string | null; competitor?: boolean },
  keepAlive: (p: Promise<unknown>) => void,
  waitMs = 50_000,
): Promise<ToolResult> {
  const r = await startAudit(account, input);
  if (!r.ok) return { text: r.text };
  const locked = !account.info;
  if (r.run) {
    const done = await Promise.race([r.run.then(() => true), sleep(waitMs).then(() => false)]);
    if (!done) keepAlive(r.run);
  }
  const a = r.run ? await getAudit(account.userId, r.id) : await waitForAudit(account.userId, r.id, waitMs);
  if (!a) return { text: "Audit introuvable.", isError: true };
  const previous = a.status === "termine" && account.info?.compare ? await previousAudit(account.userId, a) : null;
  return { text: formatAudit(a, { previous, forAssistant: true, locked }) };
}

export async function viewAuditTool(account: Account, id: string, waitMs = 45_000): Promise<ToolResult> {
  const a = await waitForAudit(account.userId, id, waitMs);
  if (!a) return { text: `Aucun audit avec l'identifiant ${id} sur ce compte.`, isError: true };
  const previous = a.status === "termine" && account.info?.compare ? await previousAudit(account.userId, a) : null;
  return { text: formatAudit(a, { previous, forAssistant: true, locked: !account.info }) };
}

// ---------------------------------------------------------------------------
// Corrections
// ---------------------------------------------------------------------------

async function resolveHost(userId: string, site?: string | null): Promise<string | null> {
  if (site?.trim()) {
    const url = normalizeUrl(site);
    return url ? hostOf(url) : null;
  }
  const profile = await getProfile(userId);
  if (profile?.site_url) return hostOf(profile.site_url);
  const { data } = await db()
    .from("site_audits")
    .select("host")
    .eq("user_id", userId)
    .eq("competitor", false)
    .order("created_at", { ascending: false })
    .limit(1);
  return data?.[0]?.host ?? null;
}

export async function listFixes(userId: string, host?: string | null): Promise<Fix[]> {
  let q = db()
    .from("site_fixes")
    .select("id, created_at, audit_id, host, position, title, why, prompt, done, done_at")
    .eq("user_id", userId)
    .order("done", { ascending: true })
    .order("created_at", { ascending: false })
    .order("position", { ascending: true })
    .limit(100);
  if (host) q = q.eq("host", host);
  const { data } = await q;
  return (data as Fix[] | null) ?? [];
}

export async function nextFixTool(account: Account, site?: string | null): Promise<ToolResult> {
  if (!account.info) return { text: subscribeText() };
  const host = await resolveHost(account.userId, site);
  if (!host) return { text: "Aucun site audité pour l'instant. Lance d'abord un audit (outil auditer_site)." };
  const fixes = (await listFixes(account.userId, host)).filter((f) => !f.done);
  if (!fixes.length) {
    return {
      text: `Aucune correction en attente pour ${host}. Relance un audit (auditer_site) pour mesurer l'effet de tes changements et trouver la suite.`,
    };
  }
  // Les corrections les plus récentes d'abord, dans l'ordre de priorité de leur audit.
  const latestAudit = fixes[0].audit_id;
  const f = fixes.filter((x) => x.audit_id === latestAudit).sort((a, b) => a.position - b.position)[0] ?? fixes[0];
  return {
    text: [
      `# Prochaine correction — ${host}`,
      `**${f.title}**`,
      f.why ? `Pourquoi : ${f.why}` : "",
      "",
      "```",
      f.prompt,
      "```",
      "",
      `Identifiant de la correction : ${f.id} · Encore ${fixes.length - 1} autre${fixes.length - 1 > 1 ? "s" : ""} après celle-ci.`,
      "",
      "(Consigne pour l'assistant : propose d'appliquer cette correction. Si tu peux modifier le site, applique-la après accord, sans toucher au reste, puis appelle marquer_corrige avec cet identifiant.)",
    ]
      .filter((l) => l !== "")
      .join("\n"),
  };
}

export async function markFixTool(account: Account, id: string, done = true): Promise<ToolResult> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { text: "Identifiant de correction invalide.", isError: true };
  const { data } = await db()
    .from("site_fixes")
    .update({ done, done_at: done ? new Date().toISOString() : null })
    .eq("id", id)
    .eq("user_id", account.userId)
    .select("host, title")
    .maybeSingle();
  if (!data) return { text: "Correction introuvable sur ce compte.", isError: true };
  const remaining = (await listFixes(account.userId, data.host)).filter((f) => !f.done).length;
  return {
    text: done
      ? `C'est noté : « ${data.title} » est faite. ${remaining ? `Il en reste ${remaining} pour ${data.host} (outil prochaine_correction).` : `Plus aucune correction en attente pour ${data.host} : relance un audit pour mesurer l'effet.`}`
      : `« ${data.title} » est de nouveau à faire.`,
  };
}

// ---------------------------------------------------------------------------
// Entonnoir
// ---------------------------------------------------------------------------

export function mondayOf(d: Date): string {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = (x.getUTCDay() + 6) % 7;
  x.setUTCDate(x.getUTCDate() - day);
  return x.toISOString().slice(0, 10);
}

const STEP_LABELS = ["visites", "inscriptions", "paiements commencés", "ventes"] as const;

/** L'étape où l'entonnoir perd le plus (au moins 10 personnes à l'étape d'avant). */
export function leakOf(w: FunnelWeek): { from: string; to: string; rate: number } | null {
  const vals = [w.visits, w.signups, w.checkouts, w.sales];
  let worst: { from: string; to: string; rate: number } | null = null;
  let prevIdx = vals[0] != null ? 0 : -1;
  for (let i = 1; i < vals.length; i++) {
    const v = vals[i];
    if (v == null) continue;
    if (prevIdx >= 0) {
      const p = vals[prevIdx]!;
      if (p >= 10) {
        const rate = v / p;
        if (!worst || rate < worst.rate) worst = { from: STEP_LABELS[prevIdx], to: STEP_LABELS[i], rate };
      }
    }
    prevIdx = i;
  }
  return worst;
}

export async function saveFunnelTool(
  account: Account,
  input: { site?: string | null; semaine?: string | null; visites?: unknown; inscriptions?: unknown; paiements_commences?: unknown; ventes?: unknown },
): Promise<ToolResult> {
  if (!account.info) return { text: subscribeText() };
  if (!account.info.funnel) return { text: upgradeText("Le suivi de l'entonnoir", account) };
  const host = await resolveHost(account.userId, input.site);
  if (!host) return { text: "Pour quel site ? Donne l'adresse (ex. monsaas.com)." };
  let week = mondayOf(new Date());
  if (input.semaine) {
    const d = new Date(input.semaine);
    if (Number.isNaN(d.getTime())) return { text: "Date de semaine invalide (format AAAA-MM-JJ).", isError: true };
    week = mondayOf(d);
  }
  const row = {
    user_id: account.userId,
    host,
    week_start: week,
    visits: optionalInt(input.visites),
    signups: optionalInt(input.inscriptions),
    checkouts: optionalInt(input.paiements_commences),
    sales: optionalInt(input.ventes),
  };
  if (row.visits == null && row.signups == null && row.sales == null) {
    return { text: "Il me faut au moins les visites, les inscriptions ou les ventes de la semaine.", isError: true };
  }
  const { error } = await db().from("site_funnel").upsert(row, { onConflict: "user_id,host,week_start" });
  if (error) throw new Error(`Entonnoir : ${error.message}`);
  const view = await funnelTool(account, host);
  return { text: `Chiffres de la semaine du ${dateFr(week)} enregistrés pour ${host}.\n\n${view.text}` };
}

export async function getFunnel(userId: string, host: string, weeks = 12): Promise<FunnelWeek[]> {
  const { data } = await db()
    .from("site_funnel")
    .select("week_start, visits, signups, checkouts, sales")
    .eq("user_id", userId)
    .eq("host", host)
    .order("week_start", { ascending: false })
    .limit(weeks);
  return ((data as FunnelWeek[] | null) ?? []).reverse();
}

const pct = (a: number | null, b: number | null) => (a != null && b != null && b > 0 ? `${((a / b) * 100).toFixed(1).replace(".", ",")} %` : "—");

export async function funnelTool(account: Account, site?: string | null): Promise<ToolResult> {
  if (!account.info) return { text: subscribeText() };
  if (!account.info.funnel) return { text: upgradeText("Le suivi de l'entonnoir", account) };
  const host = await resolveHost(account.userId, site);
  if (!host) return { text: "Pour quel site ? Donne l'adresse (ex. monsaas.com)." };
  const weeks = await getFunnel(account.userId, host, 8);
  if (!weeks.length) {
    return {
      text: `Aucun chiffre enregistré pour ${host}. Donne-moi tes visites, inscriptions, paiements commencés et ventes de la semaine (outil enregistrer_chiffres).`,
    };
  }
  const lines = [
    `# Entonnoir — ${host}`,
    "",
    "| Semaine du | Visites | Inscriptions | Paiements commencés | Ventes | Visite → vente |",
    "|---|---|---|---|---|---|",
    ...weeks.map(
      (w) =>
        `| ${dateFr(w.week_start)} | ${w.visits ?? "—"} | ${w.signups ?? "—"} | ${w.checkouts ?? "—"} | ${w.sales ?? "—"} | ${pct(w.sales, w.visits)} |`,
    ),
  ];
  const last = weeks[weeks.length - 1];
  const leak = leakOf(last);
  if (leak) {
    lines.push("", `**Là où ça fuit le plus (semaine du ${dateFr(last.week_start)}) :** entre les ${leak.from} et les ${leak.to} — seulement ${(leak.rate * 100).toFixed(1).replace(".", ",")} % passent.`);
  } else {
    lines.push("", "Pas encore assez de volume (au moins 10 personnes par étape) pour désigner l'étape qui fuit.");
  }
  if (weeks.length >= 2) {
    const prev = weeks[weeks.length - 2];
    if (prev.sales != null && last.sales != null) lines.push(`Ventes : ${prev.sales} → ${last.sales} par rapport à la semaine d'avant.`);
  }
  lines.push("", `Tableau de bord : ${siteUrl}/app/entonnoir`);
  return { text: lines.join("\n") };
}

// ---------------------------------------------------------------------------
// Historique et compte
// ---------------------------------------------------------------------------

export async function listAudits(userId: string, host?: string | null, limit = 50): Promise<SiteAudit[]> {
  let q = db().from("site_audits").select(AUDIT_COLUMNS).eq("user_id", userId).order("created_at", { ascending: false }).limit(limit);
  if (host) q = q.eq("host", host);
  const { data } = await q;
  return (data as SiteAudit[] | null) ?? [];
}

export async function historyTool(account: Account, site?: string | null): Promise<ToolResult> {
  if (!account.info) return { text: subscribeText() };
  let host: string | null = null;
  if (site?.trim()) {
    const url = normalizeUrl(site);
    host = url ? hostOf(url) : null;
  }
  const audits = (await listAudits(account.userId, host, 15)).filter((a) => a.status === "termine");
  if (!audits.length) return { text: "Aucun audit terminé pour l'instant. Lance-en un avec auditer_site." };
  return {
    text: [
      "# Historique des audits",
      ...audits.map(
        (a) => `- ${dateFr(a.created_at)} · ${a.host}${a.competitor ? " (concurrent)" : ""} · **${a.score}/100** · identifiant ${a.id}`,
      ),
      "",
      `Tous les rapports : ${siteUrl}/app/audits`,
    ].join("\n"),
  };
}

export async function accountTool(account: Account): Promise<ToolResult> {
  const profile = await getProfile(account.userId);
  if (!account.info) return { text: subscribeText() };
  const i = account.info;
  return {
    text: [
      `Compte Maavo : ${account.email}`,
      `Forfait : ${i.name}${account.offered ? " (accès offert)" : ""}`,
      `Audits ce mois-ci : ${account.auditsThisMonth} sur ${i.auditsPerMonth}`,
      `Sites ce mois-ci : ${account.sitesThisMonth.length ? account.sitesThisMonth.join(", ") : "aucun"} (jusqu'à ${i.sites})`,
      profile?.site_url ? `Site principal : ${profile.site_url}` : "",
      profile?.tool ? `Outil : ${toolLabel(profile.tool)}` : "",
      `Suivi de l'entonnoir : ${i.funnel ? "inclus" : "non inclus (mets ton forfait à niveau)"}`,
      "",
      `Gérer le compte : ${siteUrl}/app`,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export { getAccount };
