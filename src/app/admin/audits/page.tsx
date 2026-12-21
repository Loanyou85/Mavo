import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";
import { toolLabel } from "@/lib/constants";
import { displayHost } from "@/lib/validation";
import type { Audit } from "@/lib/types";

export const metadata: Metadata = { title: "Audits" };

const FILTERS = [
  { id: "", label: "Tous" },
  { id: "en_attente", label: "À faire" },
  { id: "diagnostic", label: "Diagnostics à livrer" },
  { id: "payes", label: "Payés" },
];

export default async function AdminAudits(props: PageProps<"/admin/audits">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const filter = typeof sp.filtre === "string" ? sp.filtre : "";

  let q = db()
    .from("audits")
    .select("id, created_at, url, tool, score, status, paid, diagnostic_status, email")
    .order("created_at", { ascending: false })
    .limit(200);
  if (filter === "en_attente") q = q.eq("status", "en_attente");
  if (filter === "diagnostic") q = q.eq("diagnostic_status", "en_attente");
  if (filter === "payes") q = q.eq("paid", true);
  const { data } = await q;
  const audits = (data ?? []) as Pick<Audit, "id" | "created_at" | "url" | "tool" | "score" | "status" | "paid" | "diagnostic_status" | "email">[];

  return (
    <div>
      <h1 className="text-3xl">Audits</h1>
      <nav aria-label="Filtres" className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link key={f.id || "all"} href={f.id ? `/admin/audits?filtre=${f.id}` : "/admin/audits"} aria-current={filter === f.id ? "true" : undefined}
            className={`rounded-full border px-3 py-1 text-sm ${filter === f.id ? "border-accent bg-accent-soft font-semibold" : "border-line text-muted hover:text-ink"}`}>
            {f.label}
          </Link>
        ))}
      </nav>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th scope="col" className="py-2 pr-3 font-medium">Date</th>
              <th scope="col" className="py-2 pr-3 font-medium">Site</th>
              <th scope="col" className="py-2 pr-3 font-medium">Outil</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Score</th>
              <th scope="col" className="py-2 pr-3 font-medium">Payé</th>
              <th scope="col" className="py-2 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody>
            {audits.map((a) => (
              <tr key={a.id} className="border-b border-line hover:bg-block">
                <td className="py-2.5 pr-3 tabular-nums text-muted">
                  {new Date(a.created_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}
                </td>
                <td className="py-2.5 pr-3">
                  <Link href={`/admin/audits/${a.id}`} className="link">{displayHost(a.url)}</Link>
                </td>
                <td className="py-2.5 pr-3">{toolLabel(a.tool)}</td>
                <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">{a.score ?? "—"}</td>
                <td className="py-2.5 pr-3">{a.paid ? "✅ Oui" : "Non"}</td>
                <td className="py-2.5">
                  {a.status === "en_attente" ? "⏳ Audit à faire" : a.diagnostic_status === "en_attente" ? "📋 Diagnostic à livrer" : a.diagnostic_status === "livre" ? "Diagnostic livré" : "Audit publié"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {audits.length === 0 && <p className="mt-6 text-muted">Aucun audit.</p>}
      </div>
    </div>
  );
}
