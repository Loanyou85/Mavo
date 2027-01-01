import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { ensureProfile } from "@/lib/account";
import { clientLabel, createAuthCode, getClient, issuer } from "@/lib/oauth";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Autoriser l'accès", robots: { index: false } };

type Params = Record<string, string | undefined>;

function pick(sp: Record<string, string | string[] | undefined>): Params {
  const out: Params = {};
  for (const k of ["response_type", "client_id", "redirect_uri", "code_challenge", "code_challenge_method", "state", "scope", "resource"]) {
    const v = sp[k];
    out[k] = Array.isArray(v) ? v[0] : v;
  }
  return out;
}

function withParams(uri: string, params: Record<string, string | undefined>) {
  const u = new URL(uri);
  for (const [k, v] of Object.entries(params)) if (v !== undefined) u.searchParams.set(k, v);
  return u.toString();
}

function ErrorCard({ text }: { text: string }) {
  return (
    <main className="glow-top flex min-h-dvh items-center justify-center px-5">
      <div className="card w-full max-w-md p-8 text-center">
        <Logo size={26} />
        <h1 className="title-md mt-6">Connexion impossible</h1>
        <p className="mt-3 text-muted">{text}</p>
        <p className="mt-6 text-sm text-muted">Relance la connexion depuis ton outil (Claude, Lovable, Cursor…).</p>
      </div>
    </main>
  );
}

async function decide(formData: FormData) {
  "use server";
  const p = Object.fromEntries(
    ["client_id", "redirect_uri", "code_challenge", "state", "scope", "decision"].map((k) => [k, String(formData.get(k) ?? "") || undefined]),
  ) as Params;
  const client = p.client_id ? await getClient(p.client_id) : null;
  if (!client || !p.redirect_uri || !client.redirect_uris.includes(p.redirect_uri) || !p.code_challenge) {
    redirect("/oauth/authorize?erreur=1");
  }
  if (p.decision !== "autoriser") {
    redirect(withParams(p.redirect_uri!, { error: "access_denied", state: p.state, iss: issuer() }));
  }
  const user = await getUser();
  if (!user) redirect("/connexion");
  await ensureProfile(user.id, user.email);
  const code = await createAuthCode({
    clientId: client!.client_id,
    userId: user.id,
    redirectUri: p.redirect_uri!,
    codeChallenge: p.code_challenge!,
    scope: p.scope ?? null,
  });
  redirect(withParams(p.redirect_uri!, { code, state: p.state, iss: issuer() }));
}

export default async function AuthorizePage({ searchParams }: PageProps<"/oauth/authorize">) {
  const sp = await searchParams;
  if (sp.erreur) return <ErrorCard text="La demande de connexion n'est pas valide." />;
  const p = pick(sp);

  const client = p.client_id ? await getClient(p.client_id) : null;
  if (!client) return <ErrorCard text="Cet outil n'est pas reconnu par Maavo." />;
  if (!p.redirect_uri || !client.redirect_uris.includes(p.redirect_uri)) {
    return <ErrorCard text="L'adresse de retour ne correspond pas à l'outil enregistré." />;
  }
  if (p.response_type !== "code" || !p.code_challenge || (p.code_challenge_method ?? "plain") !== "S256") {
    redirect(withParams(p.redirect_uri, { error: "invalid_request", error_description: "PKCE S256 requis", state: p.state, iss: issuer() }));
  }

  const user = await getUser();
  const here = `/oauth/authorize?${new URLSearchParams(Object.entries(p).filter(([, v]) => v !== undefined) as [string, string][]).toString()}`;
  if (!user) redirect(`/connexion?next=${encodeURIComponent(here)}`);

  const label = clientLabel(client);
  let returnHost = "";
  try {
    returnHost = new URL(p.redirect_uri).host || new URL(p.redirect_uri).protocol;
  } catch {}

  return (
    <main className="glow-top flex min-h-dvh items-center justify-center px-5 py-10">
      <div className="card w-full max-w-md p-7 sm:p-9">
        <div className="flex items-center justify-center gap-3 text-muted">
          <Logo size={26} />
          <span aria-hidden="true">↔</span>
          <span className="text-lg font-semibold text-ink">{label}</span>
        </div>
        <h1 className="title-md mt-7 text-center">Connecter {label} à Maavo</h1>
        <p className="mt-3 text-center text-muted">
          {label} pourra auditer tes sites, lire tes corrections et ton entonnoir, et enregistrer tes chiffres, au nom de ton compte.
        </p>

        <div className="mt-6 rounded-xl bg-block px-4 py-3 text-sm">
          <p className="text-muted">Compte Maavo</p>
          <p className="font-medium text-ink">{user.email}</p>
        </div>

        <form action={decide} className="mt-6 grid gap-3">
          <input type="hidden" name="client_id" value={client.client_id} />
          <input type="hidden" name="redirect_uri" value={p.redirect_uri} />
          <input type="hidden" name="code_challenge" value={p.code_challenge} />
          {p.state !== undefined && <input type="hidden" name="state" value={p.state} />}
          {p.scope !== undefined && <input type="hidden" name="scope" value={p.scope} />}
          <button type="submit" name="decision" value="autoriser" className="btn-dark btn-lg w-full">
            Autoriser
          </button>
          <button type="submit" name="decision" value="refuser" className="btn-secondary w-full">
            Refuser
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          Tu seras renvoyé vers {returnHost}. Tu peux couper l&apos;accès à tout moment depuis ton compte Maavo, rubrique Connecteur.
        </p>
        <p className="mt-2 text-center text-xs">
          <a href={`/auth/signout?next=${encodeURIComponent(here)}`} className="link">
            Ce n&apos;est pas toi ? Changer de compte
          </a>
        </p>
      </div>
    </main>
  );
}
