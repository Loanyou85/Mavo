import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/Legal";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegales() {
  return (
    <LegalPage title="Mentions légales">
      <section>
        <h2>Éditeur du site</h2>
        <p>
          <Todo>nom ou raison sociale</Todo> — <Todo>forme juridique (micro-entreprise, SAS…)</Todo>
          <br />
          Adresse : <Todo>adresse du siège</Todo>
          <br />
          SIREN / SIRET : <Todo>numéro</Todo> — RCS : <Todo>ville et numéro, le cas échéant</Todo>
          <br />
          TVA intracommunautaire : <Todo>numéro ou « TVA non applicable, art. 293 B du CGI »</Todo>
          <br />
          Contact : <a href="mailto:maavosupport@gmail.com">maavosupport@gmail.com</a>
        </p>
      </section>
      <section>
        <h2>Directeur de la publication</h2>
        <p>
          <Todo>nom et prénom</Todo>
        </p>
      </section>
      <section>
        <h2>Hébergement</h2>
        <p>
          Site hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.
          <br />
          Base de données : Supabase Inc., région États-Unis (Virginie).
        </p>
      </section>
      <section>
        <h2>Propriété intellectuelle</h2>
        <p>
          Les textes, le logo Maavo et l&apos;interface du site sont la propriété de <Todo>éditeur</Todo>. Toute reproduction
          sans autorisation est interdite.
        </p>
      </section>
    </LegalPage>
  );
}
