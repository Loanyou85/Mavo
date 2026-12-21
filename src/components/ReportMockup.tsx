import { ScoreRing, SubScores } from "@/components/ScoreRing";
import { FunnelBars } from "@/components/FunnelBars";
import { PromptBlock } from "@/components/CopyButton";
import { PROMPT_FOOTER } from "@/lib/prompts";

/**
 * Maquette HTML/CSS d'un rapport Maavo, avec des données FICTIVES clairement signalées.
 * Ce n'est pas un vrai client.
 */
export function ReportMockup() {
  const prompt =
    "Dans mon projet Lovable, modifie le haut de la page d'accueil :\n" +
    "- Remplace le titre par une phrase qui dit pour qui est l'outil et ce qu'il fait gagner.\n" +
    "- Ajoute sous le titre un seul bouton « Essayer gratuitement ».\n" +
    "- Vérifie que le bouton est visible sans faire défiler sur un écran de 390 px.\n" +
    "Ne touche à rien d'autre.\n\n" +
    PROMPT_FOOTER;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-block px-4 py-2.5 text-sm sm:px-5">
        <span className="truncate font-medium">📄 Rapport · exemple-saas.fr</span>
        <span className="shrink-0 rounded-full border border-line bg-white px-2 py-0.5 text-xs text-muted">Exemple fictif</span>
      </div>

      <div className="grid gap-6 p-4 sm:p-6 md:grid-cols-2">
        <section aria-label="Score" className="flex flex-col items-center gap-5 sm:flex-row md:flex-col lg:flex-row">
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
        </section>

        <section aria-label="Entonnoir">
          <h3 className="mb-3 text-sm font-semibold">Entonnoir · 30 jours</h3>
          <FunnelBars
            steps={[
              { label: "Visites", value: 1200 },
              { label: "Inscriptions", value: 36 },
              { label: "Écrans de paiement", value: 9 },
              { label: "Ventes", value: 2 },
            ]}
          />
        </section>

        <section aria-label="Plan d'action" className="md:col-span-2">
          <h3 className="mb-3 text-sm font-semibold">Plan d&apos;action · 3 corrections</h3>
          <ol className="space-y-2">
            {[
              "Dire en une phrase pour qui est l'outil",
              "Un seul bouton visible sans défiler sur mobile",
              "Montrer le prix avant l'inscription",
            ].map((t, i) => (
              <li key={t} className="flex items-start gap-3 rounded-[8px] border border-line px-3 py-2.5 text-[15px]">
                <span aria-hidden="true" className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded-[4px] border border-[#c7c7c5]" />
                <span>
                  <span className="text-muted">{i + 1}.</span> {t}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="Prompt" className="md:col-span-2">
          <PromptBlock title="Prompt pour la correction n°1" text={prompt} />
        </section>
      </div>
    </div>
  );
}
