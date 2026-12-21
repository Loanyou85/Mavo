/** Mise en page des textes légaux + marqueur visible des champs à compléter. */
export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <article className="container-page max-w-3xl py-12 sm:py-16">
      <h1 className="text-[36px] leading-tight sm:text-[44px]">{title}</h1>
      <p className="mt-2 text-sm text-muted">Dernière mise à jour : {updated ?? <Todo>date</Todo>}</p>
      <div className="mt-10 space-y-8 text-[15px] leading-relaxed [&_h2]:mb-2 [&_h2]:text-xl [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-2 [&_ul]:mt-2 [&_ul]:space-y-1">
        {children}
      </div>
    </article>
  );
}

/** Champ à remplir dans un texte légal. Visible en production aussi : à compléter avant le lancement. */
export function Todo({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-[#fff3bf] px-1 text-ink">[À REMPLIR : {children}]</mark>;
}
