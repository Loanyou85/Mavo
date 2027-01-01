import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { ensureProfile } from "@/lib/account";
import { mcpUrl } from "@/lib/oauth";
import { Onboarding } from "@/components/app/Onboarding";

export const metadata: Metadata = { title: "Bienvenue", robots: { index: false } };

export default async function BienvenuePage(props: PageProps<"/bienvenue">) {
  const user = await requireUser("/bienvenue");
  const profile = await ensureProfile(user.id, user.email);
  const sp = await props.searchParams;
  return (
    <Onboarding
      mcpUrl={mcpUrl()}
      startAt={sp.etape === "connecter" || profile.onboarded_at ? "connect" : "prep"}
      initial={{ site: profile.site_url ?? "", target: profile.target ?? "", tool: profile.tool ?? "" }}
      alreadyConnected={Boolean(profile.connected_at)}
    />
  );
}
