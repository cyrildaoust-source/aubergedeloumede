# Design system de l'Oumède

Une seule façon de faire pour le site, la caisse, Instagram et les mails.

| Pour | Ouvrir |
| --- | --- |
| Une publication ou une story | [Modèles Instagram de l'Oumède](https://claude.ai/artifact/PjkcBz6TfmB6MMZG4XDXTJ) |
| Répondre à un client | [Mails types de l'Oumède](https://claude.ai/artifact/NmjZ5T4ovUDF26HDy5ZJcT) |
| Voir les couleurs, les composants et les logos | [Design system de l'Oumède](https://claude.ai/artifact/3LGRxchTTdbfkJnieuZPa8) |

## Ce que la maison dégage

Une maison dans les vignes, tenue par des gens. Tout doit être calme, précis et vrai. On montre les vraies photos, on dit les vraies distances, on répond à la question posée.

## Écrire

- La réponse d'abord, le reste ensuite.
- Des phrases courtes, avec un verbe. « Nous vous attendons entre 16 h et 20 h. »
- On vouvoie les clients.
- Pas de petit texte au-dessus des titres, pas d'italique, pas de mot en capitales.
- Pas de « cadre idyllique », « écrin », « expérience unique ». On nomme ce qu'on voit : la pergola, les parasols, le mur blanc.
- Pas de prix sur le site ni sur Instagram.
- Si une phrase peut partir sans que rien ne manque, elle part.

## Couleurs

Elles viennent toutes de la maison.

| Nom | D'où elle vient | Où elle sert |
| --- | --- | --- |
| Olivier | les feuilles, le logo | boutons, aplats principaux |
| Nuit | l'ombre des arbres | menu de la caisse, avis |
| Chaux | les murs | cartes, texte sur couleur |
| Pierre | le sol de la terrasse | fonds d'écran et de mail |
| Piscine | les serviettes brodées | arrivées, piscine, alentours |
| Tomette | la terre cuite | alerte, chambre qui se libère |
| Soleil | la lumière du matin | petit-déjeuner, compteurs |

Une couleur forte par image. Le texte est blanc sur olivier, nuit, piscine et tomette. Il est nuit sur soleil et sur pierre.

## Typographie

Cormorant Garamond en 600 pour les titres, à partir de 30 px. Inter pour tout ce qui se lit et se touche, 14 px au minimum. Deux tailles par carte suffisent. Les chiffres importants sont en Inter, pour se lire d'un coup d'œil.

## Formes

Boutons et étiquettes en pilule, cartes et photos à 18 px, champs à 10 px. Pas d'ombre sous les cartes : le fond pierre les détache. Le [feston](https://claude.ai/artifact/3LGRxchTTdbfkJnieuZPa8) est réservé à Instagram et aux mails.

## Photos

Lumière du jour, à hauteur d'yeux, un seul sujet. Garder une zone calme, ciel, mur ou eau, pour poser le titre. Assombrir la photo sous un texte blanc jusqu'à ce qu'il se lise sans effort. Pas de filtre, pas de banque d'images, pas d'image générée.

## La caisse

- La page du jour répond à trois questions : qui arrive, qui part, qu'est-ce qu'il reste à faire.
- Une allergie passe avant tout et reste en haut jusqu'à ce que la cuisine soit prévenue.
- Une action pleine par carte. Tout se touche au doigt, 44 px au minimum.
- Un chiffre n'est affiché que s'il change ce qu'on fait ensuite.
- Pas de phrase d'explication sous les titres.

## Instagram

Sur neuf publications, viser quatre photos de la maison, deux idées autour de Ramatuelle, un avis, un petit-déjeuner et une disponibilité. Les couvertures « À la une » prennent chacune une couleur de la maison.

## Références

Repérées sur Mobbin, avec ce qu'on en a gardé.

- [Airbnb, page du jour](https://mobbin.com/screens/a712767b-113c-4ead-875d-40a5fa2f9830) : la journée découpée par arrivées et départs.
- [Airbnb, calendrier](https://mobbin.com/screens/46f6201c-beb9-4125-878f-884a60fdc4e8) : une barre par séjour, avec le nom seul.
- [Booking.com](https://mobbin.com/screens/4d774ab6-9a0c-4a09-b14a-902ecdf089b2) : les demandes à traiter en premier.
- [OpenTable](https://mobbin.com/screens/86a90572-381c-4caa-a50f-eb7eba0e93d0) : les notes sur les clients visibles pendant le service.
- [Fresha](https://mobbin.com/screens/a7176ed8-306f-4a3e-b7c2-e00c90091898) : la couleur au service de l'état.
- [Jobber](https://mobbin.com/screens/4180c32c-84d6-4126-876a-d4f2894bd47d) : les choses à faire à côté de l'argent à encaisser.
- [Todoist](https://mobbin.com/screens/0fb69450-d00e-4d7f-840e-24d402e2b453) : le rond à cocher et la ligne nue.
- [Wise](https://mobbin.com/screens/941bbffd-0637-4caa-ab05-3e74087507c2) : les montants en gros et les boutons en pilule.
- [KOBU](https://mobbin.com/sites/sections/79b3c5a4-83c8-46f4-a63a-fcd4697964cd) : une charte tenue par peu de couleurs.
- [Mory Sacko](https://mobbin.com/sites/sections/96a5a485-2b70-48b4-b3d4-f6e94e1cbc25) : un motif propre à la maison.
- [Flodesk](https://mobbin.com/screens/91b3f28a-e8bc-4195-96e3-765fdd42da5e) : des mails avec une idée et un bouton.
- [Adobe Express](https://mobbin.com/screens/1d0df3a9-9caf-428a-9741-6e988b5b788f) : des modèles rangés par usage.

## Dans ce dépôt

- `tokens.css` est la source des couleurs et des formes. `assets/css/style.css` (site) et `crm/app` (caisse) en reprennent les valeurs.
- `node design-system/mails/build.mjs` régénère les dix mails (`mails/html/`) et la page qui sert à les remplir (`mails/mails-types.html`), à partir de `mails/mails.mjs`.
- Les photos des mails sont dans `assets/mail/`. Elles s'affichent chez les clients une fois le site en ligne.
