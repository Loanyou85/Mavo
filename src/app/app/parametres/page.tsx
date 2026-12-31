import { requireUser } from "@/lib/auth";
import { getProfile } from "@/lib/account";
import { ProfileForm } from "@/components/app/ProfileForm";
import { PageTitle } from "@/components/app/ui";

export const metadata = { title: "Paramètres" };

const ERREURS: Record<string, string> = {
  confirmation: "Tape SUPPRIMER pour confirmer la suppression.",
  "abonnement-actif": "Résilie d'abord ton abonnement (rubrique Abonnement), puis supprime ton compte.",
};

export default async function ParametresPage(props: PageProps<"/app/parametres">) {
  const user = await requireUser("/app/parametres");
  const p = await getProfile(user.id);
  const sp = await props.searchParams;
  const erreur = typeof sp.erreur === "string" ? ERREURS[sp.erreur] : undefined;
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Paramètres" sub={user.email} />
      <div className="card p-6">
        <h2 className="mb-4 font-semibold text-ink">Ton profil</h2>
        <ProfileForm p={{ first_name: p?.first_name ?? "", site: p?.site_url ?? "", target: p?.target ?? "", tool: p?.tool ?? "" }} />
        <p className="mt-4 text-xs text-muted">Maavo s&apos;en sert pour auditer ton site par défaut et écrire les corrections dans le bon format.</p>
      </div>
      <div className="card mt-5 p-6">
        <h2 className="font-semibold text-ink">Tes données</h2>
        <p className="mt-1 text-sm text-muted">Télécharge tout ce que Maavo garde sur toi (audits, corrections, entonnoir, paiements).</p>
        <a href="/api/account/export" className="btn-secondary mt-4">
          Exporter mes données
        </a>
      </div>
      <div className="card mt-5 border-[#f3d4d1] p-6">
        <h2 className="font-semibold text-danger">Supprimer mon compte</h2>
        <p className="mt-1 text-sm text-muted">Supprime tes audits, corrections, chiffres et connexions. Les paiements restent archivés (obligation comptable).</p>
        {erreur && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {erreur}
          </p>
        )}
        <form action="/api/account/delete" method="post" className="mt-4 flex flex-wrap gap-2">
          <label htmlFor="confirmation" className="sr-only">
            Tape SUPPRIMER
          </label>
          <input id="confirmation" name="confirmation" className="field max-w-48" placeholder="Tape SUPPRIMER" autoComplete="off" />
          <button type="submit" className="btn border border-[#f3d4d1] bg-white text-danger hover:bg-[#fdecec]">
            Supprimer
          </button>
        </form>
      </div>
    </div>
  );
}
