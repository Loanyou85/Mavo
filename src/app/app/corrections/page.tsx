import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatDate, getFixes } from "@/lib/client-data";
import { ToolPicker, ToolPrompt } from "@/components/ToolPrompt";
import { toggleFix } from "@/app/app/actions";

export const metadata: Metadata = { title: "Mes corrections" };

export default async function Corrections() {
  const user = await requireUser("/app/corrections");
  const fixes = await getFixes(user.email);
  const done = fixes.filter((f) => f.done).length;

  return (
    <div>
      <h1 className="text-3xl">Mes corrections</h1>
      {fixes.length === 0 ? (
        <p className="mt-4 text-muted">
          Tes corrections apparaîtront ici avec le diagnostic complet ou le suivi.{" "}
          <Link href="/tarifs" className="link">Voir les offres</Link>
        </p>
      ) : (
        <>
          <p className="mt-2 text-muted">
            {done} sur {fixes.length} faite{done > 1 ? "s" : ""}.
          </p>
          <div className="mt-2 h-1.5 max-w-sm rounded-full bg-block" aria-hidden="true">
            <div className="h-full rounded-full bg-accent" style={{ width: `${(done / fixes.length) * 100}%` }} />
          </div>
          <div className="mt-6">
            <ToolPicker />
          </div>
          <ul className="mt-6 space-y-4">
            {fixes.map((f) => (
              <li key={f.id} className={`card p-5 ${f.done ? "opacity-70" : ""}`}>
                <div className="flex items-start gap-3">
                  <form action={toggleFix}>
                    <input type="hidden" name="id" value={f.id} />
                    <input type="hidden" name="done" value={f.done ? "0" : "1"} />
                    <button
                      type="submit"
                      aria-label={f.done ? `Marquer « ${f.title} » comme à faire` : `Marquer « ${f.title} » comme faite`}
                      aria-pressed={f.done}
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border text-sm ${
                        f.done ? "border-accent-ink bg-accent-ink text-white" : "border-[#b9b9b7] bg-white hover:border-ink"
                      }`}
                    >
                      {f.done ? "✓" : ""}
                    </button>
                  </form>
                  <div className="min-w-0 flex-1">
                    <p className={`font-semibold ${f.done ? "line-through" : ""}`}>{f.title}</p>
                    <p className="text-sm text-muted">Semaine du {formatDate(f.week_of)}</p>
                    {f.why && <p className="mt-2 text-[15px] text-muted">{f.why}</p>}
                    {!f.done && (
                      <div className="mt-4">
                        <ToolPrompt text={f.prompt} title="Prompt" chooser={false} />
                      </div>
                    )}
                    {f.done && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm text-muted">Revoir le prompt</summary>
                        <div className="mt-3">
                          <ToolPrompt text={f.prompt} title="Prompt" chooser={false} />
                        </div>
                      </details>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
