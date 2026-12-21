import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatDate, getAudits } from "@/lib/client-data";
import { toolLabel } from "@/lib/constants";
import { displayHost } from "@/lib/validation";

export const metadata: Metadata = { title: "Mes rapports" };

export default async function Rapports() {
  const user = await requireUser("/app/rapports");
  const audits = await getAudits(user.email);

  return (
    <div>
      <h1 className="text-3xl">Mes rapports</h1>
      {audits.length === 0 ? (
        <p className="mt-4 text-muted">
          Aucun rapport pour l&apos;instant. <Link href="/audit" className="link">Lancer un audit gratuit</Link>
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {audits.map((a) => (
            <li key={a.id}>
              <Link href={`/audit/resultat/${a.id}`} className="flex items-center justify-between gap-4 py-4 hover:bg-block sm:px-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">📄 {displayHost(a.url)}</p>
                  <p className="text-sm text-muted">
                    {formatDate(a.created_at)} · {toolLabel(a.tool)}
                    {a.diagnostic_status === "livre" ? " · Diagnostic complet" : a.diagnostic_status === "en_attente" ? " · Diagnostic en préparation" : ""}
                  </p>
                </div>
                <span className="shrink-0 text-right">
                  {a.status === "termine" && a.score !== null ? (
                    <span className="text-xl font-bold tabular-nums">{a.score}<span className="text-sm font-normal text-muted">/100</span></span>
                  ) : (
                    <span className="rounded-full bg-block px-2.5 py-1 text-xs font-semibold text-muted">En cours</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
