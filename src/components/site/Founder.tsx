import { fondateur } from "@/content/site";
import { contactEmail } from "@/lib/env";

/** « Qui est derrière Maavo » : un nom, un visage (ou l'initiale) et une adresse où écrire. */
export function Founder() {
  return (
    <section aria-labelledby="fondateur" className="container-narrow pt-6 pb-16 sm:pb-20">
      <div className="card flex flex-col items-center gap-6 p-7 text-center sm:flex-row sm:items-start sm:gap-8 sm:p-10 sm:text-left">
        {fondateur.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fondateur.photo}
            alt={`${fondateur.nom}, ${fondateur.role}`}
            width={96}
            height={96}
            className="h-24 w-24 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="font-display flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-accent-ink text-4xl font-extrabold text-white"
          >
            {fondateur.nom.charAt(0)}
          </span>
        )}
        <div>
          <h2 id="fondateur" className="title-md">
            Qui est derrière Maavo
          </h2>
          {fondateur.texte.map((t) => (
            <p key={t} className="mt-3 text-lg leading-snug text-ink-soft">
              {t}
            </p>
          ))}
          <p className="mt-5 font-semibold text-ink">{fondateur.nom}</p>
          <p className="text-[15px] text-muted">
            {fondateur.role} ·{" "}
            <a href={`mailto:${contactEmail}`} className="link">
              {contactEmail}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
