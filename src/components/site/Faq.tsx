import { IconPlus } from "@/components/icons";

export type FaqItem = { q: string; a: React.ReactNode };

/** Questions en cartes blanches dépliables (élément natif <details>, sans JavaScript). */
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="mx-auto max-w-3xl space-y-3.5">
      {items.map((item) => (
        <details key={item.q} className="card group overflow-hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[17px] font-medium text-ink [&::-webkit-details-marker]:hidden">
            {item.q}
            <IconPlus className="h-5 w-5 shrink-0 text-ink-soft transition-transform group-open:rotate-45 motion-reduce:transition-none" />
          </summary>
          <div className="px-6 pb-6 text-[15px] leading-relaxed text-muted">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
