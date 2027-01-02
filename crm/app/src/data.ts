import { addDays } from "@/lib/format";

export type Source = "booking" | "airbnb" | "site" | "tel";
export type Category = "pdj" | "minibar" | "activites" | "extras";
export type Room = { id: string; nom: string; type: string; prix: number };
/** `parJour` : la quantité est multipliée par la durée du séjour. */
export type Article = { id: string; label: string; prix: number; unit?: string; parJour?: boolean; partenaire?: string; com?: string };
export type Client = {
  id: string; nom: string; sejours: number; total: number; prefs: string[]; refus: string[]; acc: string[];
  avec?: string; pays?: string; langue?: string; email?: string; tel?: string; occasion?: string; notes?: string; allergie?: string;
};
export type Line = { id: string; q: number; d: string };
/** `auth` : validé par le client, avec 3D Secure ou son code. `plateforme` : encaissé par Booking.com ou Airbnb. */
export type Payment = { label: string; amount: number; d?: string; auth?: boolean; plateforme?: boolean };
/** Conditions d'une réservation directe. `acompte` en % des nuits, `solde` et `gratuite` en jours avant l'arrivée. `gratuite: null` : jamais remboursable. */
export type Terms = { acompte: number; solde: number; gratuite: number | null };
/** Une saison va du premier au dernier mois inclus, selon la date d'arrivée. Sans mois : le reste de l'année. */
export type Season = { id: string; nom: string; mois?: [number, number]; termes: Terms };
export type LinkKind = "acompte" | "solde" | "nuits";
export type Cancelled = { date: string; par: "client" | "absent" | "auberge"; du: number; verse: number };
export type Dispute = {
  id: number; stay: number; amount: number; motif: "fraude" | "annulation" | "service"; reseau: string; recu: string; limite: string;
  status: "open" | "sent" | "won" | "lost" | "refunded";
};
export type Stay = {
  id: number; cl: string; room: string; du: string; au: string; src: Source; ref: string; ad: number; enf: number; pdj: boolean;
  lignes: Line[]; pay: Payment[]; prevue?: string; reelle?: string; depart?: string; parti?: string;
  /** Jour de la réservation, puis jour d'envoi de chaque lien de paiement et de sa relance. */
  cree?: string; liens?: Partial<Record<LinkKind, { envoye: string; relance?: string }>>;
  /** Preuves datées : conditions acceptées, pièce d'identité vérifiée, note signée. */
  conditions?: string; piece?: string; signe?: string; annule?: Cancelled;
  /** Conditions en vigueur à la réservation : changer une saison ne touche pas les séjours déjà réservés. */
  termes?: Terms;
};
export type Check = "draps" | "serv" | "mini";
export type Housekeeping = Record<Check, boolean> & { note: string; times?: Partial<Record<Check, string>> };
export type Request = {
  id: number; nom: string; email: string; tel?: string; langue: string; du: string; au: string; ad: number; enf: number;
  ages?: string; pref?: string; recu: string; msg: string; status: "new" | "answered"; answer?: string;
};
export type Offer = { id: string; stay: number; article: string; q: number; why: string };
export type Step = { id: string; auto: boolean; when: string; label: string; detail: string; date: (s: Stay) => string };

/** La maquette vit un jour figé : le jeudi 16 juillet 2026 à 09:40. */
export const TODAY = "2026-07-16";
export const NOW = "09:40";
export const CITY_TAX = 1.65;

export const SOURCES: Record<Source, string> = { booking: "Booking.com", airbnb: "Airbnb", site: "Site", tel: "Téléphone" };
export const CATEGORIES: Record<Category, string> = { pdj: "Petit-déjeuner", minibar: "Minibar", activites: "Activités", extras: "Extras" };
export const CHECKS: [Check, string][] = [["draps", "Draps changés"], ["serv", "Serviettes changées"], ["mini", "Minibar vérifié"]];

export const ROOMS: Room[] = [
  { id: "c1", nom: "Chambre 1", type: "Confort", prix: 180 },
  { id: "c2", nom: "Chambre 2", type: "Standard", prix: 180 },
  { id: "c3", nom: "Chambre 3", type: "Double Supérieure / Triple", prix: 230 },
  { id: "c4", nom: "Chambre 4", type: "Double Supérieure", prix: 220 },
  { id: "so", nom: "Chambre 5", type: "Suite Familiale", prix: 390 },
  { id: "st", nom: "Chambre 6", type: "Studio", prix: 240 },
  { id: "sj", nom: "Chambre 7", type: "Suite Junior", prix: 290 }
];
export const CATALOGUE: Record<Category, Article[]> = {
  pdj: [
    { id: "pdj", label: "Petit-déjeuner continental", prix: 18, unit: "par personne" },
    { id: "pdjc", label: "Petit-déjeuner en chambre", prix: 22, unit: "par personne" },
    { id: "pdje", label: "Petit-déjeuner enfant (moins de 12 ans)", prix: 10, unit: "par enfant" }
  ],
  minibar: [
    { id: "eau", label: "Eau minérale 50 cl", prix: 4 },
    { id: "soda", label: "Soda", prix: 4 },
    { id: "biere", label: "Bière locale", prix: 6 },
    { id: "rose", label: "Rosé de Ramatuelle, 75 cl", prix: 32 },
    { id: "chips", label: "Chips artisanales", prix: 4 }
  ],
  activites: [
    { id: "bateau", label: "Sortie bateau, baie de Pampelonne", prix: 85, unit: "par personne, demi-journée", partenaire: "Les Bateaux du Golfe", com: "15 %" },
    { id: "degust", label: "Dégustation au domaine voisin", prix: 35, unit: "par personne", partenaire: "Domaine des Vignes", com: "20 %" },
    { id: "velo", label: "Vélo électrique", prix: 45, unit: "par jour", partenaire: "À choisir" },
    { id: "cuisine", label: "Cours de cuisine provençale", prix: 95, unit: "par personne", partenaire: "Atelier Mistral", com: "15 %" },
  ],
  extras: [
    { id: "early", label: "Arrivée anticipée (dès 11 h)", prix: 30 },
    { id: "late", label: "Départ tardif (jusqu'à 15 h)", prix: 30 },
    { id: "fleurs", label: "Bouquet et bouteille en chambre", prix: 55, unit: "séjour en amoureux, anniversaire" },
    { id: "panier", label: "Panier du marché et recette de la maison", prix: 69, unit: "dîner pour 2, Studio et Suite Familiale (cuisine)" },
    { id: "courses", label: "Courses livrées avant l'arrivée", prix: 25, unit: "service, en plus du montant des courses, Studio et Suite Familiale" },
    { id: "lit", label: "Lit bébé (0 à 2 ans)", prix: 0, unit: "sur demande, selon disponibilité" },
    { id: "petitchien", label: "Petit chien", prix: 30, unit: "par animal et par jour", parJour: true },
    { id: "grandchien", label: "Grand chien", prix: 60, unit: "par animal et par jour", parJour: true }
  ]
};

const KNOWN: Client[] = [
  { id: "lefevre", nom: "Sophie Lefèvre", avec: "Marc Lefèvre", pays: "France", langue: "Français", email: "s.lefevre@exemple.fr", tel: "+33 6 12 34 56 78", sejours: 3, total: 5840, prefs: ["Chambre 4, côté vignes", "Oreillers fermes", "Petit-déjeuner à 9 h en terrasse"], occasion: "Anniversaire de mariage le 17 juillet", notes: "Viennent chaque été. Aiment le rosé du domaine voisin." , refus: ["Vélo électrique (2025)"], acc: ["Petit-déjeuner (3 séjours sur 3)", "Dégustation (2025)"] },
  { id: "clarke", nom: "Emma Clarke", avec: "Tom Clarke et Oliver (2 ans)", pays: "Royaume-Uni", langue: "Anglais", email: "emma.clarke@example.co.uk", tel: "+44 7700 900 123", sejours: 1, total: 0, prefs: ["Lit bébé pour Oliver (2 ans)"], notes: "Voyage avec son conjoint et leur fils.", refus: [], acc: [] },
  { id: "martin", nom: "Julie Martin", avec: "Thomas Martin", pays: "France", langue: "Français", email: "julie.martin@exemple.fr", tel: "+33 6 98 76 54 32", sejours: 1, total: 0, prefs: [], notes: "Réservé sur le site. Arrivent en voiture depuis Lyon.", refus: [], acc: [] },
  { id: "weber", nom: "Lukas Weber", pays: "Allemagne", langue: "Allemand, anglais", email: "l.weber@beispiel.de", tel: "+49 151 2345 6789", sejours: 1, total: 0, prefs: ["Végétarien"], refus: ["Petit-déjeuner"], acc: ["Vélo électrique"] },
  { id: "rossi", nom: "Marco Rossi", avec: "Elena Rossi et Giulia (9 ans)", pays: "Italie", langue: "Italien, anglais", email: "marco.rossi@esempio.it", tel: "+39 333 123 4567", sejours: 1, total: 0, prefs: ["Allergie aux fruits à coque (Giulia, 9 ans)"], allergie: "Allergie aux fruits à coque pour Giulia (9 ans)", notes: "Deux adultes, une enfant.", refus: [], acc: [] },
  { id: "dubois", nom: "Claire Dubois", pays: "Belgique", langue: "Français", email: "claire.dubois@exemple.be", tel: "+32 470 12 34 56", sejours: 2, total: 2210, prefs: ["Thé vert au petit-déjeuner", "Ménage en fin de matinée"], notes: "Écrit un livre, cherche le calme.", refus: [], acc: ["Sortie bateau demain matin"] }
];

const PASSING = ["Nguyen", "Peeters", "Bernard", "Jan de Vries", "Garcia", "Morel", "Hansen", "Laurent", "Isabelle Moreau", "Anna Schmidt", "Paul Durand", "Nathalie Perrin"];
export const CLIENTS: Client[] = [
  ...KNOWN,
  ...PASSING.map((nom) => ({ id: nom.toLowerCase().replace(/[^a-z]/g, ""), nom, sejours: 1, total: 0, prefs: [], refus: [], acc: [] })),
];

/** Séjours d'avant la caisse. */
export const PAST_STAYS: Record<string, { mois: string; room: string; nuits: number; total: number }[]> = {
  lefevre: [{ mois: "Août 2025", room: "Chambre 4", nuits: 5, total: 2160 }, { mois: "Juillet 2024", room: "Chambre 4", nuits: 6, total: 2480 }],
  dubois: [{ mois: "Septembre 2025", room: "Chambre 7", nuits: 6, total: 2210 }],
};

const RAW: (Omit<Stay, "lignes" | "ref"> & { lignes: [string, number, string][] })[] = [
  { id: 1, cl: "martin", room: "c1", du: "2026-07-16", au: "2026-07-20", src: "site", ad: 2, enf: 0, prevue: "16:30", depart: "11:00", pdj: false, lignes: [], pay: [{ label: "Nuits (lien de paiement)", amount: 733.2, d: "2026-05-28" }],
    cree: "2026-05-28", conditions: "2026-05-28", liens: { nuits: { envoye: "2026-05-28" } } },
  { id: 2, cl: "nguyen", room: "c1", du: "2026-07-11", au: "2026-07-15", src: "booking", ad: 2, enf: 0, prevue: "15:00", reelle: "15:20", depart: "10:30", pdj: true, lignes: [], pay: [{ label: "Prépayé sur Booking.com", amount: 733.2 }] },
  { id: 3, cl: "peeters", room: "c1", du: "2026-07-21", au: "2026-07-26", src: "booking", ad: 2, enf: 0, pdj: false, lignes: [], pay: [] },
  { id: 4, cl: "bernard", room: "c2", du: "2026-07-10", au: "2026-07-15", src: "tel", ad: 2, enf: 0, prevue: "15:00", reelle: "15:30", depart: "10:40", pdj: true, lignes: [["pdj", 2, "11/07"], ["pdj", 2, "12/07"], ["pdj", 2, "13/07"], ["pdj", 2, "14/07"]], pay: [{ label: "Acompte 50 % (virement)", amount: 450, d: "2026-05-22" }], cree: "2026-05-20", piece: "2026-07-10", termes: { acompte: 50, solde: 0, gratuite: 30 } },
  { id: 5, cl: "jandevries", room: "c2", du: "2026-07-18", au: "2026-07-22", src: "airbnb", ad: 2, enf: 0, prevue: "17:00", pdj: false, lignes: [], pay: [] },
  { id: 6, cl: "garcia", room: "c3", du: "2026-07-12", au: "2026-07-15", src: "booking", ad: 2, enf: 0, pdj: false, lignes: [], pay: [{ label: "Prépayé sur Booking.com", amount: 699.9 }] },
  { id: 7, cl: "rossi", room: "c3", du: "2026-07-16", au: "2026-07-23", src: "booking", ad: 2, enf: 1, prevue: "18:00", pdj: true, lignes: [], pay: [{ label: "Prépayé sur Booking.com", amount: 1610 }] },
  { id: 8, cl: "lefevre", room: "c4", du: "2026-07-12", au: "2026-07-19", src: "booking", ad: 2, enf: 0, prevue: "15:00", reelle: "14:45", depart: "10:00", pdj: true,
    lignes: [["pdj", 2, "13/07"], ["pdj", 2, "14/07"], ["pdj", 2, "15/07"], ["pdj", 2, "16/07"], ["degust", 2, "14/07"], ["rose", 1, "14/07"], ["eau", 3, "15/07"]], pay: [{ label: "Acompte (Booking.com)", amount: 462 }] },
  { id: 9, cl: "weber", room: "st", du: "2026-07-13", au: "2026-07-16", src: "booking", ad: 1, enf: 0, prevue: "15:00", reelle: "19:10", depart: "11:00", pdj: false,
    lignes: [["velo", 2, "14/07"], ["biere", 4, "14/07"], ["eau", 2, "15/07"], ["soda", 1, "15/07"]], pay: [{ label: "Nuits prépayées (Booking.com)", amount: 720 }] },
  { id: 10, cl: "morel", room: "st", du: "2026-07-17", au: "2026-07-24", src: "site", ad: 2, enf: 0, pdj: false, lignes: [], pay: [], cree: "2026-07-10", liens: { nuits: { envoye: "2026-07-10" } } },
  { id: 11, cl: "dubois", room: "sj", du: "2026-07-10", au: "2026-07-17", src: "site", ad: 1, enf: 0, prevue: "16:00", reelle: "16:05", depart: "10:00", pdj: true,
    lignes: [["pdj", 1, "11/07"], ["pdj", 1, "12/07"], ["pdj", 1, "13/07"], ["pdj", 1, "14/07"], ["pdj", 1, "15/07"], ["pdj", 1, "16/07"], ["bateau", 1, "17/07"]], pay: [{ label: "Nuits (lien de paiement)", amount: 2041.55, d: "2026-04-12" }],
    cree: "2026-04-12", conditions: "2026-04-12", piece: "2026-07-10", liens: { nuits: { envoye: "2026-04-12" } } },
  { id: 12, cl: "hansen", room: "sj", du: "2026-07-19", au: "2026-07-25", src: "airbnb", ad: 2, enf: 0, pdj: false, lignes: [], pay: [] },
  { id: 13, cl: "clarke", room: "so", du: "2026-07-14", au: "2026-07-21", src: "airbnb", ad: 2, enf: 1, prevue: "16:00", reelle: "17:30", depart: "10:00", pdj: true,
    lignes: [["pdj", 2, "15/07"], ["pdje", 1, "15/07"], ["pdj", 2, "16/07"], ["pdje", 1, "16/07"], ["lit", 1, "14/07"]], pay: [{ label: "Nuits payées sur Airbnb", amount: 2730 }] },
  { id: 15, cl: "isabellemoreau", room: "so", du: "2026-08-03", au: "2026-08-10", src: "site", ad: 4, enf: 1, pdj: true, lignes: [], pay: [{ label: "Nuits (lien de paiement)", amount: 2776.2, d: "2026-03-02" }],
    cree: "2026-03-02", conditions: "2026-03-02", liens: { nuits: { envoye: "2026-03-02" } } },
  { id: 18, cl: "nathalieperrin", room: "c4", du: "2026-09-12", au: "2026-09-17", src: "site", ad: 2, enf: 0, pdj: false, lignes: [], pay: [{ label: "Acompte 50 % (lien de paiement)", amount: 550, d: "2026-07-08" }],
    cree: "2026-07-08", conditions: "2026-07-08", liens: { acompte: { envoye: "2026-07-08" } } },
  { id: 17, cl: "pauldurand", room: "c3", du: "2026-06-28", au: "2026-07-03", src: "site", ad: 2, enf: 0, prevue: "17:00", reelle: "17:10", depart: "11:00", parti: "10:45", pdj: false, lignes: [["rose", 1, "29/06"]],
    pay: [{ label: "Acompte 50 % (lien de paiement)", amount: 575, d: "2026-05-03" }, { label: "Solde des nuits (lien de paiement)", amount: 591.5, d: "2026-06-14" }, { label: "Extras, carte", amount: 32, d: "2026-07-03" }],
    cree: "2026-05-03", conditions: "2026-05-03", piece: "2026-06-28", signe: "2026-07-03", liens: { acompte: { envoye: "2026-05-03" }, solde: { envoye: "2026-06-14" } } },
  { id: 16, cl: "annaschmidt", room: "c4", du: "2026-08-08", au: "2026-08-14", src: "booking", ad: 2, enf: 0, pdj: false, lignes: [], pay: [] },
  { id: 14, cl: "laurent", room: "so", du: "2026-07-22", au: "2026-07-26", src: "tel", ad: 4, enf: 0, pdj: false, lignes: [], pay: [], cree: "2026-07-15", liens: { nuits: { envoye: "2026-07-15" } } }
];

const AIRBNB_REFS: Record<number, string> = { 5: "HM0OQ8ZK4D", 12: "HMO0P2W9XA", 13: "HM8D0OJ3RT" };
const refOf = (id: number, src: Source) =>
  src === "booking" ? `4${String(id * 7301).padStart(9, "0")}` : AIRBNB_REFS[id] ?? `OUM-2026-${String(100 + id).padStart(4, "0")}`;

/** La première saison qui contient le mois d'arrivée s'applique, sinon la dernière de la liste. */
export const SEASONS: Season[] = [
  { id: "ete", nom: "Juillet et août", mois: [7, 8], termes: { acompte: 100, solde: 0, gratuite: null } },
  { id: "reste", nom: "Reste de l'année", termes: { acompte: 50, solde: 14, gratuite: 30 } },
];
export const seasonOf = (seasons: Season[], du: string) => {
  const m = Number(du.slice(5, 7));
  return seasons.find((s) => s.mois && s.mois[0] <= m && m <= s.mois[1]) ?? seasons[seasons.length - 1];
};

const online = (src: Source) => src === "booking" || src === "airbnb";
export const STAYS: Stay[] = RAW.map((s) => ({
  ...s, termes: s.termes ?? seasonOf(SEASONS, s.du).termes, ref: refOf(s.id, s.src), lignes: s.lignes.map(([id, q, d]) => ({ id, q, d })),
  pay: s.pay.map((p) => ({ ...p, plateforme: online(s.src), auth: /lien|carte/.test(p.label) })),
}));

export const DISPUTES: Dispute[] = [
  { id: 1, stay: 17, amount: 591.5, motif: "fraude", reseau: "Visa", recu: "2026-07-14", limite: "2026-07-28", status: "open" },
];

export const HOUSEKEEPING: Record<string, Housekeeping> = {
  c1: { draps: true, serv: true, mini: true, note: "Prête pour Julie Martin" },
  c2: { draps: true, serv: true, mini: true, note: "Libre jusqu'au 18" },
  c3: { draps: true, serv: true, mini: true, note: "Lit simple fait pour Giulia" },
  c4: { draps: false, serv: false, mini: false, note: "Recouche, draps prévus aujourd'hui" },
  st: { draps: false, serv: false, mini: false, note: "Départ Weber à 11 h, à refaire en entier" },
  sj: { draps: false, serv: false, mini: false, note: "Recouche, après 11 h (préférence cliente)" },
  so: { draps: true, serv: false, mini: false, note: "Recouche en cours" }
};

export const REQUESTS: Request[] = [
  { id: 1, nom: "Hélène Garnier", email: "helene.garnier@exemple.fr", tel: "+33 6 45 12 78 90", langue: "Français", du: "2026-08-18", au: "2026-08-22", ad: 2, enf: 0, recu: "Aujourd'hui à 07:52", msg: "Nous fêtons nos vingt ans de mariage. Une chambre calme, si possible avec vue, serait parfaite.", status: "new" },
  { id: 2, nom: "James Whitfield", email: "j.whitfield@example.co.uk", tel: "+44 7700 900 456", langue: "Anglais", du: "2026-09-05", au: "2026-09-12", ad: 2, enf: 2, ages: "6 et 9 ans", pref: "so", recu: "Hier à 22:10", msg: "Is the pool fenced? Our youngest can't swim yet. We would love the suite with the kitchen.", status: "new" },
  { id: 3, nom: "Paola Ferri", email: "paola.ferri@esempio.it", langue: "Italien, français", du: "2026-07-27", au: "2026-07-30", ad: 2, enf: 0, pref: "c4", recu: "Mardi 14 juillet", msg: "Trois nuits fin juillet, côté vignes si possible.", status: "answered", answer: "Séjour proposé le 14 juillet en Chambre 4. En attente de sa réponse." }
];

export const OFFERS: Offer[] = [
  { id: "martin", stay: 1, article: "pdj", q: 8, why: "2 personnes, 4 matins" },
  { id: "lefevre", stay: 8, article: "fleurs", q: 1, why: "Anniversaire de mariage demain" },
  { id: "rossi", stay: 7, article: "velo", q: 2, why: "2 vélos, une journée" },
];

export const STEPS: Step[] = [
  { id: "j7", auto: true, when: "7 jours avant", label: "Préparer le séjour", detail: "Arrivée, petit-déjeuner, plages", date: (s) => addDays(s.du, -7) },
  { id: "veille", auto: true, when: "Veille de l'arrivée", label: "À demain", detail: "Itinéraire, arrivée de 16 h à 20 h", date: (s) => addDays(s.du, -1) },
  { id: "accueil", auto: false, when: "Arrivée", label: "Accueil", detail: "Verre de rosé, Wi-Fi et guide de la région", date: (s) => s.du },
  { id: "lendemain", auto: true, when: "Lendemain, 10 h", label: "Tout se passe bien ?", detail: "Le numéro de la réception", date: (s) => addDays(s.du, 1) },
  { id: "depart", auto: true, when: "Veille du départ, 17 h", label: "Avant votre départ", detail: "Heure de départ et règlement", date: (s) => addDays(s.au, -1) },
  { id: "carte", auto: false, when: "Veille du départ", label: "Carte de remerciement", detail: "À déposer en chambre", date: (s) => addDays(s.au, -1) },
  { id: "avis", auto: false, when: "Départ", label: "Demander un avis Google", detail: "Le QR code est sur le comptoir", date: (s) => s.au },
  { id: "j2", auto: true, when: "2 jours après", label: "Merci", detail: "Avec le lien vers les avis Google", date: (s) => addDays(s.au, 2) },
  { id: "retour", auto: true, when: "5 mois après", label: "La saison revient", detail: "Réserver en direct", date: (s) => addDays(s.au, 150) },
];

/** Chiffre d'affaires en euros : mois, nuits, extras. */
export const REVENUE: [string, number, number][] = [["Avril", 19400, 1900], ["Mai", 29800, 3400], ["Juin", 41200, 5600]];
