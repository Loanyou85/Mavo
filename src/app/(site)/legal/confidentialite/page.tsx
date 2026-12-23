import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { contactEmail } from "@/lib/env";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Confidentialite() {
  return (
    <LegalPage title="Politique de confidentialité" updated="21 décembre 2026">
      <section>
        <h2>Responsable du traitement</h2>
        <p>
          Loan You EI, 1 impasse des Noisetiers, 85640 Mouchamps, France — contact : <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>
      </section>
      <section>
        <h2>Données collectées et pourquoi</h2>
        <ul>
          <li>
            <strong>Audit</strong> : lien du site, outil utilisé, cible, prix, chiffres facultatifs, adresse e-mail. But : réaliser
            l&apos;audit et te l&apos;envoyer. Base légale : exécution du service demandé.
          </li>
          <li>
            <strong>Conseils par e-mail</strong> : uniquement si tu as coché la case prévue. Base légale : consentement, retirable à
            tout moment.
          </li>
          <li>
            <strong>Compte et paiement</strong> : adresse e-mail, historique de paiements et d&apos;abonnement. Les données de carte
            sont traitées par Stripe ; nous n&apos;y avons jamais accès. Base légale : contrat et obligations comptables.
          </li>
          <li>
            <strong>Mesure du parcours</strong> : compteurs anonymes (page vue, étape du formulaire, source de trafic comme
            TikTok ou Instagram). Identifiant aléatoire limité à l&apos;onglet, aucun cookie, aucune donnée personnelle.
          </li>
          <li>
            <strong>Publicité (TikTok, Meta)</strong> : seulement si tu acceptes dans le bandeau cookies. Tu peux changer
            d&apos;avis via « Gérer les cookies » en bas de page.
          </li>
        </ul>
      </section>
      <section>
        <h2>Durées de conservation</h2>
        <p>
          Audits et comptes : 3 ans après le dernier contact. Factures : 10 ans (obligation légale).
          Compteurs anonymes : 13 mois.
        </p>
      </section>
      <section>
        <h2>Sous-traitants</h2>
        <ul>
          <li>Vercel (hébergement)</li>
          <li>Supabase (base de données, connexion) — région États-Unis (Virginie)</li>
          <li>Stripe (paiement)</li>
          <li>Anthropic (analyse automatique : le lien et le texte public du site à auditer, jamais ta carte)</li>
        </ul>
        <p className="mt-2">
          Certains de ces prestataires sont situés aux États-Unis. Les transferts sont encadrés par le Data Privacy Framework
          UE–États-Unis ou les clauses contractuelles types de la Commission européenne.
        </p>
      </section>
      <section>
        <h2>Tes droits</h2>
        <p>
          Tu peux exporter ou supprimer tes données à tout moment depuis ton espace (Compte). Tu disposes aussi d&apos;un droit
          d&apos;accès, de rectification, d&apos;opposition et de limitation : écris à <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Tu peux
          saisir la CNIL (cnil.fr).
        </p>
      </section>
    </LegalPage>
  );
}
