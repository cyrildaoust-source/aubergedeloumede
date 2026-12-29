import { existsSync, readdirSync } from "node:fs";
// Jeu d'icônes en ligne (tracés 24×24, style trait) – inspirés de Lucide (licence ISC).
export const ICONS = {
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
};

const MAP = {
  "Climatisation": "snow", "TV": "tv", "Wifi & Internet": "wifi", "Serviettes de bain": "towel", "Terrasse": "sun",
  "Sèche-cheveux": "wind", "Produits d'accueil": "soap", "Coffre-fort": "lock", "Mini bar": "fridge", "Téléphone": "telephone",
  "Machine à café": "coffee", "Bouilloire": "kettle", "Cuisine équipée": "kitchen", "Kitchenette": "kitchen",
  "Piscine extérieure": "pool", "Petit-déjeuner sur demande": "breakfast", "Parking extérieur gratuit": "parking", "Lit supplémentaire": "bed", "Canapé": "sofa", "Canapé-lit": "sofa",
};
export const iconFor = (label) => MAP[label] || "check";

// Pictogrammes dessinés pour l'Auberge (choisis par Cyril) : assets/picto/<nom>.svg, générés par build/pictos.py.
// Ils sont appelés par <use> (fichier mis en cache) ; « @@PICTO@@ » est remplacé par le bon chemin dans layout().
const PICTO_DIR = new URL("../assets/picto/", import.meta.url);
const PICTO = new Set(existsSync(PICTO_DIR) ? readdirSync(PICTO_DIR).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)) : []);

export const icon = (name, cls = "") => {
  if (PICTO.has(name)) return `<svg class="icon icon--picto${cls ? " " + cls : ""}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="@@PICTO@@${name}.svg#p"/></svg>`;
  return `<svg class="icon${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.check}</svg>`;
};
