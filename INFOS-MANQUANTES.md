# Informations à fournir

Ce qu'il manque pour finir le site. Envoyez-les dans la conversation du projet ; chaque ligne indique où l'information sera saisie.
Dernière mise à jour : 2 janvier 2027.

## 0. Conditions affichées avant l'envoi d'une demande (le plus important)

Le site dit pour l'instant que l'acompte et l'annulation sont donnés avec la réponse. Trois informations manquent :

- **Délai de réponse** : par exemple « Sous 24 h, 7 jours sur 7 ».
- **Acompte** : montant ou pourcentage, et moyen de paiement (virement, carte, lien de paiement).
- **Conditions d'annulation** pour une réservation en direct : jusqu'à quand l'annulation est gratuite, et ce qui est retenu ensuite.

Saisie : `content/infos-pratiques.json` → `delai_reponse`, `acompte`, `annulation_directe`.

## Saison 2027

Ouverture le 7 mai 2027. **Date de fermeture à confirmer** : 26 septembre ou 3 octobre. En attendant, le site dit « fin septembre, à confirmer » et le calendrier s'arrête au 26 septembre.

Saisie : `content/tarifs.json` → `saison` (`fermeture`, puis `fermeture_confirmee` à `true`).

## 1. Tarifs par logement

Les prix sont masqués pour l'instant (`SHOW_PRICES = false` dans `build/build.mjs`). Pour les réafficher, renseigner les tarifs puis passer cette valeur à `true`.
Un prix « à partir de » par nuit suffit (basse saison), et si possible le prix en haute saison.

| Logement | À partir de (€ / nuit) | Haute saison (€ / nuit) |
|---|---|---|
| Chambre 1, Chambre Confort | | |
| Chambre 2, Chambre Standard | | |
| Chambre 3, Chambre Double Supérieure / Triple | | |
| Chambre 4, Chambre Double Supérieure | | |
| Chambre 5, Suite Familiale | | |
| Chambre 6, Studio | | |
| Chambre 7, Suite Junior | | |

Saisie : `content/tarifs.json` → `chambres.<logement>.a_partir_de`.

## 2. Photos

- **Chambre 2** : aucune photo à elle (Booking la range avec la Chambre 1). Il en faut au moins 4 : chambre, salle de bains, terrasse, vue.
- **Originaux en haute définition** des photos de chambres : celles de Booking font 723 à 1086 px de large et sont un peu floues en plein écran. Idéalement 2000 px ou plus.
- Facultatif : vérifier que les photos de Booking « Chambre Double Supérieure » (lit avec fauteuil en cuir et miroir) sont bien celles de la **Chambre 4**.

Saisie : `assets/photos/` puis `content/chambres.json` → `photos`.

## 3. Petit-déjeuner

- La carte : ce qui est servi (boissons, viennoiseries, produits locaux…).
- Les horaires de service.

Saisie : `content/tarifs.json` → `petit_dejeuner.menu` et `petit_dejeuner.horaires`.

## 4. Réservation

- **Disponibilités en ligne** : aujourd'hui le formulaire prépare un e-mail. Choisir entre garder ce fonctionnement, un service d'envoi de formulaire (Formspree ou équivalent) ou un moteur de réservation relié à un calendrier.
- **Conditions d'annulation** : le site dit « précisées avec notre réponse ». Si elles sont fixes, les donner pour les afficher.
- **Moyens de paiement** : le site dit « règlement sur place en espèces ». À confirmer ou compléter (carte, virement, acompte).

## 5. Mentions légales (obligatoire avant la mise en ligne)

- Raison sociale et forme de l'entreprise
- Numéro SIRET
- Directeur ou directrice de la publication
- Hébergeur du site (nom, adresse)

Saisie : page `mentions-legales.html` (dans `build/build.mjs`).

## 6. Version anglaise

- Faire relire les textes anglais par quelqu'un dont c'est la langue maternelle si possible (`content/en.json`).
