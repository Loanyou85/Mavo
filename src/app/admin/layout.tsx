import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin Maavo" }, robots: { index: false, follow: false } };

const ITEMS = [
  { href: "/admin", label: "Tunnel" },
  { href: "/admin/audits", label: "Audits" },
  { href: "/admin/clients", label: "Clients & revenus" },
  { href: "/admin/paiements", label: "Paiements" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <AppShell email={user.email} items={ITEMS} badge="Admin" extraLink={{ href: "/app", label: "Espace client" }}>
      {children}
    </AppShell>
  );
}
