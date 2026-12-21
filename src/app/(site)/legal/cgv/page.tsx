import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/Legal";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function Cgv() {
  return (
    <LegalPage title="Conditions générales de vente">
      <p>
        Ces conditions encadrent les services vendus sur ce site par <Todo>éditeur</Todo>. Elles sont à faire relire par un
        professionnel avant la mise en ligne.
      </p>
      <section>
        <h2>1. Services</h2>
        <ul>
          <li>Audit express : gratuit. Score sur 100, 3 problèmes, un mini-prompt pour le problème n°1.</li>
          <li>
            Diagnostic complet : 79 € TTC, paiement unique. Audit, analyse de l&apos;entonnoir, plan d&apos;action en 3
            corrections et prompt complet (ou liste de modifications à faire à la main pour Webflow, Wix, Shopify). Délai de
            livraison : <Todo>délai</Todo>.
          </li>
          <li>
            Suivi : 24 € TTC par mois sans engagement, ou 199 € TTC par an. Diagnostic inclus, entonnoir mis à jour chaque
            semaine, une nouvelle correction et son prompt chaque semaine, historique de progression.
          </li>
        </ul>
      </section>
      <section>
        <h2>2. Prix et paiement</h2>
        <p>
          Les prix sont indiqués en euros, <Todo>TTC / HT, TVA applicable ou non</Todo>. Le paiement se fait en ligne par
          Stripe (carte bancaire, Apple Pay, Google Pay). Une facture est envoyée par e-mail.
        </p>
      </section>
      <section>
        <h2>3. Garantie du diagnostic complet</h2>
        <p>
          Si nous ne trouvons aucun problème à corriger sur ton site, le diagnostic complet est intégralement remboursé.
          Demande à adresser à <a href="mailto:maavosupport@gmail.com">maavosupport@gmail.com</a> dans un délai de <Todo>nombre de jours</Todo> après la livraison.
        </p>
      </section>
      <section>
        <h2>4. Abonnement « Suivi » et résiliation</h2>
        <p>
          L&apos;abonnement se renouvelle automatiquement chaque mois (ou chaque année). Il est sans engagement et se résilie à
          tout moment depuis l&apos;espace client (Compte → Gérer mon abonnement). La résiliation prend effet à la fin de la
          période payée. <Todo>politique de remboursement de la période en cours</Todo>
        </p>
      </section>
      <section>
        <h2>5. Droit de rétractation</h2>
        <p>
          Pour les clients consommateurs : le service est fourni dès le paiement, à ta demande expresse. Conformément à
          l&apos;article L221-28 du Code de la consommation, <Todo>à faire valider : renonciation au droit de rétractation pour
          un contenu numérique ou un service pleinement exécuté</Todo>.
        </p>
      </section>
      <section>
        <h2>6. Responsabilité</h2>
        <p>
          Maavo fournit des recommandations et des prompts. Tu restes responsable des modifications apportées à ton site : vérifie
          les changements avant de les mettre en ligne. Aucun résultat commercial n&apos;est garanti.
        </p>
      </section>
      <section>
        <h2>7. Médiation et litiges</h2>
        <p>
          Médiateur de la consommation : <Todo>nom et coordonnées du médiateur</Todo>. Droit applicable : droit français.
        </p>
      </section>
    </LegalPage>
  );
}
