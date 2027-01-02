# La caisse de l'Auberge de l'Oumède

Outil privé pour la réception, le suivi des clients et le ménage, prévu sur `gestion.aubergedeloumede.com`.

C'est une maquette : les données sont fictives, rien n'est enregistré, et rien n'est relié à Booking.com, Airbnb ou Stripe.

- [`caisse-oumede.html`](caisse-oumede.html) : la caisse compilée en un seul fichier, à ouvrir dans un navigateur.
- [`app/`](app) : le code source, en React et TypeScript, avec les composants shadcn/ui dans `app/src/components/ui`.
- [`conception.md`](conception.md) : modules, synchronisation avec les plateformes, plan de travail, questions pour Carla.

## Modifier la caisse

```sh
cd crm/app
npm ci
npm run dev      # aperçu pendant le travail
npm run build    # vérifie les types et régénère ../caisse-oumede.html
```

Les clients, les séjours, les prix et le catalogue sont dans `app/src/data.ts`.
Les conditions de paiement de départ, par saison, sont dans `SEASONS` (`app/src/data.ts`) et se changent dans l'écran « Paiements ».
