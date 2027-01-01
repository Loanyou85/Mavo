import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { contactEmail } from "@/lib/env";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Confidentialite() {
  return (
    <LegalPage title="Politique de confidentialité" updated="31 décembre 2026">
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
            <strong>Compte</strong> : adresse e-mail, prénom (si tu te connectes avec Google : nom et adresse fournis par Google), réponses
            de bienvenue (site, cible, outil). But : créer ton compte et adapter les audits. Base légale : exécution du contrat.
          </li>
          <li>
            <strong>Audits et suivi</strong> : adresses des sites audités, résultats, corrections, chiffres de l&apos;entonnoir que tu
            communiques. But : fournir le service. Base légale : exécution du contrat.
          </li>
          <li>
            <strong>Connecteur</strong> : liste des outils connectés (Claude, Lovable, Cursor…), dates de connexion et d&apos;utilisation.
            Les jetons d&apos;accès sont stockés sous forme chiffrée irréversible. Maavo ne lit pas tes conversations : il ne reçoit que
            les demandes que ton outil lui envoie (adresse à auditer, chiffres, etc.).
          </li>
          <li>
            <strong>Paiement</strong> : historique de paiements et d&apos;abonnement. Les données de carte sont traitées par Stripe ; nous
            n&apos;y avons jamais accès. Base légale : contrat et obligations comptables.
          </li>
          <li>
            <strong>Mesure d&apos;audience</strong> : pages vues, site d&apos;où tu arrives, type d&apos;appareil, rattachés à un
            identifiant aléatoire propre à l&apos;onglet. Sans cookie, sans adresse IP, sans lien avec ton compte. Pour ton compte, nous
            gardons seulement la provenance de ta première visite et les étapes franchies (questions, connecteur, audit, paiement). But :
            comprendre où le parcours bloque. Base légale : intérêt légitime. Conservation : 13 mois.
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
          Compte, audits et suivi : tant que le compte existe, puis 3 ans après le dernier contact. Factures : 10 ans (obligation
          légale).
        </p>
      </section>
      <section>
        <h2>Sous-traitants</h2>
        <ul>
          <li>Vercel (hébergement)</li>
          <li>Supabase (base de données, connexion) — région États-Unis (Virginie)</li>
          <li>Stripe (paiement)</li>
          <li>Anthropic (analyse automatique : l&apos;adresse, les captures et le texte public du site audité, jamais ta carte)</li>
          <li>Google (connexion avec Google, si tu la choisis)</li>
          <li>Resend (envoi des codes de connexion par e-mail)</li>
        </ul>
        <p className="mt-2">
          Certains de ces prestataires sont situés aux États-Unis. Les transferts sont encadrés par le Data Privacy Framework
          UE–États-Unis ou les clauses contractuelles types de la Commission européenne.
        </p>
      </section>
      <section>
        <h2>Tes droits</h2>
        <p>
          Tu peux exporter ou supprimer tes données à tout moment depuis ton espace (Paramètres). Tu disposes aussi d&apos;un droit
          d&apos;accès, de rectification, d&apos;opposition et de limitation : écris à <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Tu peux
          saisir la CNIL (cnil.fr).
        </p>
      </section>
    </LegalPage>
  );
}
