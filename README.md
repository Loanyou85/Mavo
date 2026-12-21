# Maavo

Le site de Maavo : un outil qui dit aux fondateurs de SaaS pourquoi leur site ne vend pas, quoi corriger en premier, et leur donne le prompt pour le faire.

**Stack** : Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (base + connexion par lien magique) · Stripe (Checkout, portail client, webhook) · Vercel.

```bash
npm install
cp .env.example .env.local   # puis remplis les valeurs
npm run dev                  # http://localhost:3000
```

---

## 1. Pages

| Route | Rôle |
|---|---|
| `/` | Accueil (hero avec champ de lien, Diagnostique/Corrige/Vends, cas Hormyx, aperçu du rapport, outils, tarifs, « Qui est derrière », FAQ, dernier appel) |
| `/audit` | Audit gratuit en 4 écrans (lien, cible et prix, chiffres, e-mail ; l'outil se choisit au moment du prompt) (progression sauvegardée, bouton retour) |
| `/audit/resultat/:id` | Résultat : en attente (phase 1), puis score + 4 sous-notes + 3 problèmes + mini-prompt + offre 79 € + partage. Privé par défaut |
| `/tarifs` | Les 3 offres + FAQ |
| `/exemples` | Analyses réelles (masquée du menu tant que la liste est vide) |
| `/merci` | Après paiement Stripe |
| `/connexion` | Lien magique **ou** code à 6 chiffres |
| `/app` | Espace client : accueil, `/app/rapports`, `/app/entonnoir`, `/app/corrections`, `/app/compte` |
| `/admin` | Tunnel 7/30 jours par source · `/admin/audits` (+ formulaire de résultat) · `/admin/clients` (CA du mois, MRR, résiliations, ajout de corrections) |
| `/legal/mentions-legales`, `/legal/cgv`, `/legal/confidentialite` | Textes avec champs `[À REMPLIR]` |

Routes serveur : `/api/audits`, `/api/audits/:id/share`, `/api/events`, `/api/checkout`, `/api/webhooks/stripe`, `/api/portal`, `/api/account/export`, `/api/account/delete`, `/auth/callback`, `/auth/signout`, et `/api/admin/audits/:id/analyze` (phase 2, désactivée).

---

## 2. Supabase

1. Crée un projet (région UE conseillée).
2. **SQL Editor** → colle et exécute [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). Le script peut être rejoué sans risque.
   - Tables : `audits`, `customers`, `payments`, `subscriptions`, `stripe_events`, `funnel_entries`, `fixes`, `events` + fonction `funnel_stats()`.
   - La RLS est activée partout **sans aucune politique** : le navigateur n'a accès à rien, seul le serveur (clé `service_role`) lit et écrit.
3. **Authentication → URL Configuration**
   - Site URL : `https://ton-domaine.fr`
   - Redirect URLs : `https://ton-domaine.fr/auth/callback**` (et `http://localhost:3000/auth/callback**` pour le dev)
4. **Authentication → Emails → SMTP** : configure ton propre SMTP (Resend, Brevo…). Le SMTP par défaut de Supabase n'envoie qu'à l'équipe du projet et à quelques e-mails par heure.
5. **Authentication → Emails → Templates** : remplace « Magic Link » **et** « Confirm signup » par ce modèle. Il marche même si le lien s'ouvre dans un autre navigateur que celui de la demande (très fréquent depuis TikTok/Instagram), et il affiche le code à 6 chiffres :

```html
<h2>Ton lien de connexion Maavo</h2>
<p><a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email">Me connecter</a></p>
<p>Ou entre ce code sur la page de connexion : <strong>{{ .Token }}</strong></p>
<p>Si tu n'as rien demandé, ignore cet e-mail.</p>
```

---

## 3. Stripe

1. Pose `STRIPE_SECRET_KEY` sur Vercel (l'intégration Stripe le fait), `ADMIN_EMAIL`, puis déploie.
2. Connecte-toi, ouvre **`/admin/paiements`** et clique **« Configurer Stripe »**. Le bouton crée, dans le compte Stripe de la clé :
   - les 3 prix en EUR (79 € unique, 24 €/mois, 199 €/an), retrouvés ensuite par leur *lookup key* (`maavo_diagnostic`, `maavo_suivi_mensuel`, `maavo_suivi_annuel`) : plus besoin de variables `STRIPE_PRICE_*` ;
   - le portail client (résiliation en fin de période, factures, carte, passage mensuel ↔ annuel) ;
   - le webhook `https://ton-domaine/api/webhooks/stripe` avec les 6 événements, et affiche **une seule fois** son secret.
3. Copie ce secret dans `STRIPE_WEBHOOK_SECRET` sur Vercel, puis redéploie. La page `/admin/paiements` doit être toute cochée.
4. **Paramètres → Moyens de paiement** (tableau de bord Stripe) : active Carte, Apple Pay, Google Pay.
5. Le site doit être joignable par Stripe : pas de « Vercel Authentication » sur l'adresse de production (ou utilise un domaine à toi).

Passer du mode test au mode réel : remplace `STRIPE_SECRET_KEY` par la clé réelle, redéploie, recommence les étapes 2 et 3.

En local : `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.

Les paiements et abonnements sont enregistrés **uniquement** par le webhook (signature vérifiée, chaque événement traité une seule fois).

---

## 4. Vercel

Importe le dépôt, puis renseigne toutes les variables de [`.env.example`](.env.example) dans *Settings → Environment Variables*. Aucune configuration de build particulière.

---

## 5. Contenu à remplir (`[À REMPLIR]`)

Tout se trouve dans [`src/content/site.ts`](src/content/site.ts). Ce qui est vide est **masqué en production** (en dev, un cadre jaune montre l'emplacement).

- `hormyxApres` : chiffres du cas Hormyx après corrections
- `fondateur` : photo (dans `/public`) + nom + 3 lignes
- `exemples` : analyses réelles, avec l'accord écrit des fondateurs
- `delaiDiagnostic` : délai de livraison du diagnostic complet

Et dans les pages légales (`src/app/(site)/legal/…`), tous les champs surlignés `[À REMPLIR : …]` (identité, SIREN, TVA, médiateur, durées de conservation, politique de remboursement du suivi, rétractation). Ces pages sont visibles : complète-les avant le lancement et fais-les relire.

---

## 6. Fonctionnement

**Résultat sur le site** : après les 4 questions, le visiteur arrive sur `/audit/resultat/:id`. Le rapport s'affiche **sur cette page** ; l'e-mail sert seulement à le retrouver plus tard (envoyé si `RESEND_API_KEY` est défini).

**Analyse automatique** (active dès que `ANTHROPIC_API_KEY` est posée ; `NEXT_PUBLIC_ANALYSE_AUTO=0` la coupe) : dès l'envoi du formulaire, `src/lib/analysis/` lit la page du client (textes, titres, boutons, prix) et, si `SCREENSHOT_API_URL` est défini, prend 3 captures (mobile et ordinateur). Claude renvoie un JSON validé (score, sous-notes, 3 problèmes, mini-prompt) et le résultat est **publié tout de suite** : la page se met à jour seule, en général en moins d'une minute. Sans captures, les sites rendus entièrement en JavaScript (Lovable, Bolt, v0…) ne sont pas lisibles : configure un service de captures (ScreenshotOne, Urlbox, ApiFlash…) pour les couvrir.

**Relais manuel** : si l'analyse échoue (site injoignable, page vide…) ou n'est pas activée, l'audit reste « en attente » et le client voit « on termine ton audit à la main, il s'affiche ici sous 24 h ». Tu le remplis dans `/admin/audits/:id` (bouton « Pré-remplir avec l'analyse IA » si la clé est posée), puis « Publier le résultat ». Pour un diagnostic payé : remplis la partie 2 puis « Livrer le diagnostic » ; les 3 corrections apparaissent sur la page du rapport et dans l'espace du client.

**Tunnel anonyme** : identifiant aléatoire par onglet (sessionStorage), sans cookie ni e-mail. La source vient de `utm_source`, puis du referrer et de l'application (TikTok, Instagram, LinkedIn). Mets `?utm_source=tiktok` (ou `instagram`, `linkedin`) dans le lien de tes bios.

**Cookies** : aucun pixel TikTok/Meta n'est chargé avant « Tout accepter ». « Tout refuser » a la même taille et le même style. « Gérer les cookies » en pied de page rouvre le bandeau.

**Prompts** : chaque prompt affiché ou enregistré se termine par « Vérifie les changements avant de les mettre en ligne. » (ajouté automatiquement s'il manque).

**Couleur d'accent** : `#2383E2` sert aux éléments graphiques (bordures, anneau de score, barres, focus). Pour le texte et le fond des boutons, le site utilise le même bleu un cran plus soutenu, `#1F75CB`, car `#2383E2` avec du blanc n'a qu'un contraste de 3,9:1 (le minimum AA est 4,5:1).
