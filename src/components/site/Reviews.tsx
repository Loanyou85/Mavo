import { IconStar } from "@/components/icons";
import type { Avis } from "@/content/site";

const COLORS = ["#2383E2", "#1E874B", "#D9730D", "#9065B0", "#C14C8A", "#0F7B6C"];

function Avatar({ a, i }: { a: Avis; i: number }) {
  if (a.photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={a.photo} alt="" className="h-11 w-11 rounded-full object-cover" width={44} height={44} />;
  }
  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-11 items-center justify-center rounded-full text-base font-semibold text-white"
      style={{ background: COLORS[i % COLORS.length] }}
    >
      {a.nom.charAt(0)}
    </span>
  );
}

/** Rangée de 3 avis (cartes blanches, étoiles, citation, auteur). */
export function Reviews({ items, offset = 0, exemples }: { items: Avis[]; offset?: number; exemples: boolean }) {
  if (!items.length) return null;
  return (
    <div>
      {exemples && (
        <p className="mb-4 text-center text-xs text-muted">
          Avis d&apos;exemple pour la maquette — ils ne s&apos;affichent pas sur le site en ligne et seront remplacés par de vrais avis.
        </p>
      )}
      <ul className="grid gap-5 md:grid-cols-3">
        {items.map((a, i) => (
          <li key={a.nom + i} className="card flex flex-col p-7">
            <div className="flex gap-1 text-star" aria-label="5 étoiles sur 5">
              {Array.from({ length: 5 }).map((_, k) => (
                <IconStar key={k} className="h-5 w-5" />
              ))}
            </div>
            <blockquote className="mt-5 flex-1 text-[17px] leading-relaxed text-ink">« {a.texte} »</blockquote>
            <div className="mt-7 flex items-center gap-3">
              <Avatar a={a} i={i + offset} />
              <div>
                <p className="font-semibold text-ink">{a.nom}</p>
                <p className="text-xs font-medium tracking-wide text-muted uppercase">{a.role}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
