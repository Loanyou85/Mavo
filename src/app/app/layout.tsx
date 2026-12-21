import type { Metadata } from "next";
import { requireUser, isAdminEmail } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = { title: { default: "Mon espace", template: "%s · Mon espace Maavo" }, robots: { index: false, follow: false } };

const ITEMS = [
  { href: "/app", label: "Accueil" },
  { href: "/app/rapports", label: "Mes rapports" },
  { href: "/app/entonnoir", label: "Mon entonnoir" },
  { href: "/app/corrections", label: "Mes corrections" },
  { href: "/app/compte", label: "Compte" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/app");
  return (
    <AppShell email={user.email} items={ITEMS} extraLink={isAdminEmail(user.email) ? { href: "/admin", label: "Admin" } : undefined}>
      {children}
    </AppShell>
  );
}
