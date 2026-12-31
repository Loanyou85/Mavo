"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCard, IconFunnel, IconHistory, IconHome, IconPlug, IconSettings, IconWrench } from "@/components/icons";

const ITEMS = [
  { href: "/app", label: "Accueil", icon: IconHome },
  { href: "/app/audits", label: "Audits", icon: IconHistory },
  { href: "/app/corrections", label: "Corrections", icon: IconWrench },
  { href: "/app/entonnoir", label: "Entonnoir", icon: IconFunnel },
  { href: "/app/connecteur", label: "Connecteur", icon: IconPlug },
  { href: "/app/abonnement", label: "Abonnement", icon: IconCard },
  { href: "/app/parametres", label: "Paramètres", icon: IconSettings },
];

export function AppNav({ mobile = false }: { mobile?: boolean }) {
  const path = usePathname();
  const isOn = (href: string) => (href === "/app" ? path === "/app" : path.startsWith(href));

  if (mobile) {
    return (
      <nav aria-label="Espace" className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {ITEMS.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            aria-current={isOn(i.href) ? "page" : undefined}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${isOn(i.href) ? "bg-ink text-white" : "text-ink-soft hover:bg-block"}`}
          >
            {i.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Espace" className="space-y-0.5">
      {ITEMS.map((i) => {
        const Icon = i.icon;
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={isOn(i.href) ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] ${
              isOn(i.href) ? "bg-[#ecebe8] font-medium text-ink" : "text-ink-soft hover:bg-[#f0efec]"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" />
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
