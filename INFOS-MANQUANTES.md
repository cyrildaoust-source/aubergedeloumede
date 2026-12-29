# Informations à fournir

Ce qu'il manque pour finir le site. Envoyez-les dans la conversation du projet ; chaque ligne indique où l'information sera saisie.
Dernière mise à jour : 29 décembre 2026.

## 0. Conditions affichées avant l'envoi d'une demande (le plus important)

Le site dit pour l'instant que l'acompte et l'annulation sont donnés avec la réponse. Trois informations manquent :

- **Délai de réponse** : par exemple « Sous 24 h, 7 jours sur 7 ».
- **Acompte** : montant ou pourcentage, et moyen de paiement (virement, carte, lien de paiement).
- **Conditions d'annulation** pour une réservation en direct : jusqu'à quand l'annulation est gratuite, et ce qui est retenu ensuite.

Saisie : `content/infos-pratiques.json` → `delai_reponse`, `acompte`, `annulation_directe`.

## Saison 2027

Le site annonce une ouverture du 1er mai au 4 octobre 2026. Donner les dates de 2027.

Saisie : `content/tarifs.json`, puis `SEASON` dans `build/build.mjs` pour le calendrier.

## 1. Tarifs par logement

Les prix sont masqués pour l'instant (`SHOW_PRICES = false` dans `build/build.mjs`). Pour les réafficher, renseigner les tarifs puis passer cette valeur à `true`.
Un prix « à partir de » par nuit suffit (basse saison), et si possible le prix en haute saison.

| Logement | À partir de (€ / nuit) | Haute saison (€ / nuit) |
|---|---|---|
| Chambre 1, Double Standard | | |
| Chambre 2, Double Standard | | |
| Chambre 3, Double Supérieure / Triple | | |
| Chambre 4, Double Supérieure | | |
| Studio | | |
| Suite Junior | | |
| Suite de L'Oumède | | |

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
