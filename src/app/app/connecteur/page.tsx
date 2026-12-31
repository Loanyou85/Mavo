import { requireUser } from "@/lib/auth";
import { getProfile } from "@/lib/account";
import { listConnections, mcpUrl } from "@/lib/oauth";
import { InstallGuide } from "@/components/InstallGuide";
import { KeyManager } from "@/components/app/KeyManager";
import { PageTitle } from "@/components/app/ui";
import { CopyButton } from "@/components/CopyButton";
import { IconCheck } from "@/components/icons";

export const metadata = { title: "Connecteur" };

export default async function ConnecteurPage() {
  const user = await requireUser("/app/connecteur");
  const [profile, connections] = await Promise.all([getProfile(user.id), listConnections(user.id)]);
  const url = mcpUrl();
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="Connecteur"
        sub={
          profile?.connected_at ? (
            <span className="inline-flex items-center gap-1.5 text-success">
              <IconCheck className="h-4 w-4" /> Maavo est branché sur ton IA
            </span>
          ) : (
            "Branche Maavo sur ton IA en une minute."
          )
        }
      />
      <div className="card p-5">
        <p className="text-sm font-medium text-muted">Adresse du connecteur</p>
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-line bg-block py-1.5 pr-1.5 pl-3.5">
          <code className="min-w-0 flex-1 truncate font-mono text-[15px] text-ink">{url}</code>
          <CopyButton text={url} />
        </div>
      </div>
      <div className="card mt-5 p-5 sm:p-7">
        <h2 className="mb-5 font-semibold text-ink">Installer</h2>
        <InstallGuide mcpUrl={url} />
      </div>
      <div className="card mt-5 p-5 sm:p-7">
        <h2 className="mb-4 font-semibold text-ink">Outils connectés</h2>
        <KeyManager connections={connections} />
      </div>
    </div>
  );
}
