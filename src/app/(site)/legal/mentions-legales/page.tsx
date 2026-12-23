import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { contactEmail } from "@/lib/env";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegales() {
  return (
    <LegalPage title="Mentions légales" updated="21 décembre 2026">
      <section>
        <h2>Éditeur du site</h2>
        <p>
          Le site Maavo (maavo.io) est édité par Loan You EI, entrepreneur individuel (micro-entreprise).
          <br />
          Adresse : 1 impasse des Noisetiers, 85640 Mouchamps, France
          <br />
          SIREN : 134 151 075 — SIRET : 134 151 075 00014
          <br />
          Immatriculé au Registre national des entreprises (RNE)
          <br />
          TVA non applicable, article 293 B du Code général des impôts
          <br />
          Contact : <a href={`mailto:${contactEmail}`}>{contactEmail}</a> · Téléphone : <a href="tel:+33780110595">07 80 11 05 95</a>
        </p>
      </section>
      <section>
        <h2>Directeur de la publication</h2>
        <p>
          Loan You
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
          Les textes, le logo Maavo et l&apos;interface du site sont la propriété de Loan You EI. Toute reproduction
          sans autorisation est interdite.
        </p>
      </section>
    </LegalPage>
  );
}
