// Génère les pages HTML statiques du site à partir de content/*.json.
// Usage : node build/build.mjs   (aucune dépendance)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { icon, iconFor } from "./icons.mjs";
import { mark } from "./mark.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const json = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));
const content = (name) => json(`content/${name}.json`);

const site = content("site");
const ROOMS = content("chambres").chambres;
const services = content("services");
const around = content("decouvrir");
const reviews = content("avis");
const rules = content("infos-pratiques");
const rates = content("tarifs");
const PHOTO_SIZES = json("assets/img/manifest.json");

// Prix masqués à la demande de Cyril : passer à true pour les réafficher depuis content/tarifs.json.
const SHOW_PRICES = false;

const SITE_URL = "https://aubergedeloumede.com";
const BOOKING_URL = "https://www.booking.com/hotel/fr/auberge-de-l-oumede.fr.html";
const CTA = "Demander un séjour";
const { contact } = site;
const TEL = contact.telephone.replace(/\s/g, "");
const booking = reviews.booking;

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (n) => String(n).replace(".", ",");
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/* ---------- Photos ---------- */
const stay = (name) => `assets/photos/booking/${name}.jpg`;
const PHOTO = {
  hero: stay("etablissement/piscine-868871279"),
  terrace: stay("double-superieure/jardin-687908198"),
  breakfastTable: stay("etablissement/petit-dejeuner-687906421"),
  view: stay("etablissement/environs-687906143"),
  pergola: stay("etablissement/jardin-687907000"),
};
const HERO_ALT = "La piscine de l'Auberge de l'Oumède, bordée d'oliviers";
const SERVICE_PHOTOS = [stay("etablissement/petit-dejeuner-687906410"), stay("etablissement/piscine-687907226"), PHOTO.pergola];

const webp = (file, width) => file.replace("assets/photos/", "assets/img/").replace(/\.\w+$/, `-${width}.webp`);
const photo = (base, file, alt, { sizes = "100vw", eager = false } = {}) => {
  const [w, h] = PHOTO_SIZES[file];
  return `<img src="${base}${webp(file, 1600)}" srcset="${base}${webp(file, 640)} ${Math.min(w, 640)}w, ${base}${webp(file, 1600)} ${Math.min(w, 1600)}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

const PHOTO_ORDER = [/\/chambre-/, /salon|divers/, /cuisine|salle-de-bains/, /jardin|environs/];
const photoRank = (file) => { const i = PHOTO_ORDER.findIndex((rx) => rx.test(file)); return i < 0 ? PHOTO_ORDER.length : i; };
const COVERS = new Map();
for (const room of ROOMS) {
  const sorted = [...room.photos].sort((a, b) => photoRank(a) - photoRank(b));
  const taken = [...COVERS.values()];
  COVERS.set(room.slug, room.couverture ?? sorted.find((p) => !taken.includes(p)));
}
const roomPhotos = (room) => {
  const cover = COVERS.get(room.slug);
  return [cover, ...room.photos.filter((p) => p !== cover).sort((a, b) => photoRank(a) - photoRank(b))];
};

/* ---------- Logements ---------- */
const kitchenOf = (room) => room.equipements.find((e) => /Cuisine|Kitchenette/.test(e));
const viewOf = (room) => {
  const raw = room.caracteristiques.find((c) => /^Vue/.test(c)) ?? room.caracteristiques.find((c) => /vue/.test(c));
  return raw.replace(/^Terrasse privative avec /, "").replace(/^vue/, "Vue");
};
const groundFloor = (room) => room.caracteristiques.some((c) => /rez-de-chaussée/.test(c));
const numberOf = (room) => `Chambre ${room.numero}`;
const priceOf = (room) => (SHOW_PRICES ? rates.chambres[room.slug]?.a_partir_de ?? rates.a_partir_de_global : null);

/* ---------- Gabarit ---------- */
const NAV = [
  ["chambres.html", "Chambres et suites"],
  ["services.html", "Services"],
  ["ramatuelle.html", "Saint-Tropez et alentours"],
  ["contact.html", "Contact"],
];

const logo = (base) => `<a class="logo" href="${base}index.html" aria-label="Auberge de l'Oumède, accueil">${mark}<span>Auberge de l'Oumède</span></a>`;
const phoneLink = (cls = "link") => `<a class="${cls}" href="tel:${TEL}">${contact.telephone_affiche}</a>`;
const mailLink = `<a class="link" href="mailto:${contact.email}">${contact.email}</a>`;

function layout({ title, desc, base = "", body, page, jsonld, requestHref = "contact.html", ogImage }) {
  const canonical = page === "index.html" ? "" : page;
  const image = ogImage ?? "assets/og-image.jpg";
  const links = NAV.map(([href, label]) => `<a href="${base}${href}"${href === page ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE_URL}/${canonical}">
<link rel="alternate" hreflang="fr" href="${SITE_URL}/${canonical}">
<link rel="alternate" hreflang="en" href="${SITE_URL}/en/${canonical}">
<link rel="alternate" hreflang="x-default" href="${SITE_URL}/${canonical}">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Auberge de l'Oumède">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE_URL}/${canonical}">
<meta property="og:image" content="${SITE_URL}/${image}">
<meta property="og:image:alt" content="${esc(ogImage ? title : HERO_ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE_URL}/${image}">
<link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${base}assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}assets/fonts/cormorant-garamond-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}assets/css/style.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ""}
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="header">
  <div class="wrap header__in">
    ${logo(base)}
    <nav class="nav" aria-label="Navigation principale">${links}</nav>
    <a class="lang" data-switch href="${base}en/${page}" hreflang="en" lang="en" aria-label="English version">EN</a>
    <a class="btn header__cta" href="${base}${requestHref}">${CTA}</a>
    <button class="btn btn--outline btn--icon header__menu" type="button" aria-label="Ouvrir le menu" aria-haspopup="dialog" data-dialog="menu">${icon("menu")}</button>
  </div>
</header>
<dialog class="sheet" id="menu" aria-label="Menu">
  <button class="btn btn--ghost btn--icon sheet__close" type="button" data-close aria-label="Fermer le menu">${icon("close")}</button>
  <nav aria-label="Navigation mobile"><a href="${base}index.html"${page === "index.html" ? ' aria-current="page"' : ""}>Accueil</a>${links}</nav>
  <p>${phoneLink()}</p>
  <a class="drawer__lang" data-switch href="${base}en/${page}" hreflang="en" lang="en">English version</a>
</dialog>
<main id="contenu">
${body}
</main>
${footer(base, page)}
${page === "contact.html" ? "" : `<div class="mbar"><a class="btn" href="${base}${requestHref}">${CTA}</a><a class="btn btn--outline btn--icon" href="tel:${TEL}" aria-label="Appeler l'Auberge">${icon("phone")}</a></div>`}
<script src="${base}assets/js/main.js" defer></script>
</body>
</html>
`;
}

const footer = (base, page) => `<footer class="footer">
  <div class="wrap footer__in">
    <div>
      ${logo(base)}
      <p>${contact.adresse}<br>${contact.code_postal} ${contact.ville}</p>
    </div>
    <ul>
      <li>${phoneLink()}</li>
      <li>${mailLink}</li>
      <li><a class="link" href="${contact.instagram}" rel="noopener" target="_blank">Instagram</a></li>
    </ul>
    <ul>
      ${NAV.map(([href, label]) => `<li><a class="link" href="${base}${href}">${label}</a></li>`).join("")}
    </ul>
    <div class="footer__legal"><span>${esc(site.pied_de_page)}</span><a class="link" href="${base}mentions-legales.html">Mentions légales</a><span class="langs"><span aria-current="true">Français</span> · <a data-switch href="${base}en/${page}" hreflang="en" lang="en">English</a></span></div>
  </div>
</footer>`;

/* ---------- Dates et voyageurs ---------- */
const viewFrom = (r) => esc(viewOf(r).replace(/^Vue sur /, "").replace(/^l/, "L"));
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const { ouverture, fermeture, fermeture_confirmee } = rates.saison;
const dayMonth = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${d === 1 ? "1er" : d} ${MONTHS[m - 1]}`; };
// Tant que la fermeture n'est pas confirmée, le site dit « fin septembre » et non le jour exact.
const roughly = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${d <= 10 ? "début" : d <= 20 ? "mi" : "fin"} ${MONTHS[m - 1]}`.replace("mi ", "mi-"); };
const SEASON_TEXT = fermeture_confirmee
  ? `Du ${dayMonth(ouverture)} au ${dayMonth(fermeture)} ${fermeture.slice(0, 4)}.`
  : `Du ${dayMonth(ouverture)} à ${roughly(fermeture)} ${fermeture.slice(0, 4)}. La date de fermeture reste à confirmer.`;
const SEASON = `data-dp data-open="${ouverture.slice(5)}" data-close="${fermeture.slice(5)}" data-season="${SEASON_TEXT}"`;
const dateField = (id, which, label) => `<div class="field"><span class="label" id="${id}-l">${label}</span><button type="button" class="input" id="${id}" data-dp-open="${which}" aria-haspopup="dialog" aria-expanded="false" aria-labelledby="${id}-l ${id}-v"><span id="${id}-v" data-dp-val="${which}">Choisir une date</span></button><p class="err">${which === "a" ? "Choisissez une date d'arrivée." : "Choisissez une date de départ après l'arrivée."}</p></div>`;
const DATE_INPUTS = '<input type="hidden" name="arrivee"><input type="hidden" name="depart">';
const guestsField = (id, max = 4) => `<div class="field"><label class="label" for="${id}">Voyageurs</label><select class="input" id="${id}" name="personnes">${Array.from({ length: max }, (_, i) => i + 1).map((n) => `<option value="${n}"${n === 2 ? " selected" : ""}>${n} ${n > 1 ? "voyageurs" : "voyageur"}</option>`).join("")}</select></div>`;
const roomField = (id) => `<div class="field"><label class="label" for="${id}">Logement</label><select class="input" id="${id}" name="chambre"><option value="">Conseillez-moi</option>${ROOMS.map((r) => `<option value="${r.slug}">${esc(r.nom)} (${r.personnes_max} pers.)</option>`).join("")}</select></div>`;
const BREAKFAST_PRICE = SHOW_PRICES ? rates.petit_dejeuner.prix_par_personne : 0;
const breakfastField = (id) => `<label class="check" for="${id}"><input type="checkbox" id="${id}" name="petitdej" value="1" data-bf="${BREAKFAST_PRICE}"><span>Ajouter le petit-déjeuner${BREAKFAST_PRICE ? ` (${BREAKFAST_PRICE} € par personne et par jour)` : ""}<small data-bf-total></small></span></label>`;

/* ---------- Blocs ---------- */
const crumbs = (base, ...trail) => `<nav class="crumbs" aria-label="Fil d'Ariane"><a href="${base}index.html">Accueil</a>${trail.map(([label, href]) => ` / ${href ? `<a href="${base}${href}">${label}</a>` : `<span aria-current="page">${label}</span>`}`).join("")}</nav>`;
const pageHead = (label, title, lead) => `<div class="wrap pagehead">
  ${crumbs("", [label])}
  <h1>${esc(title)}</h1>
  <p class="lead">${esc(lead)}</p>
</div>`;

const roomCard = (room, base) => `<article class="room">
  ${photo(base, COVERS.get(room.slug), `${room.nom}, Auberge de l'Oumède`, { sizes: "(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 25vw" })}
  <h3><a href="${base}chambres/${room.slug}.html">${esc(room.nom)}</a></h3>
  <p>${esc([numberOf(room), ...(kitchenOf(room) ? [lower(kitchenOf(room))] : [])].join(", "))}</p>
  <p><span>${room.surface_m2} m²</span>, <span>${room.personnes_max} personnes</span></p>
  ${SHOW_PRICES ? `<p>Dès ${priceOf(room)} € la nuit</p>` : ""}
</article>`;

const QUOTES = ["Patrick", "Sandrine", "Benjamin"];
const allQuotes = [...reviews.temoignages_affiches_sur_le_site, ...reviews.autres_extraits_booking];
const quotesBlock = () => `<div class="quotes">${QUOTES.map((name) => allQuotes.find((q) => q.auteur === name)).map((q) => `<figure>
    <blockquote${q.langue ? ` lang="${q.langue}"` : ""}>${q.langue === "en" ? `“${esc(q.texte)}”` : `« ${esc(q.texte)} »`}</blockquote>
    <figcaption>${q.auteur}${q.pays ? `, ${q.pays}` : ""}</figcaption>
  </figure>`).join("")}</div>
  <p class="muted">Avis publiés sur Booking.com, où l'Auberge est notée ${num(booking.note_globale)} sur 10 pour ${booking.nombre_avis} avis (relevé le 18 novembre 2026). <a class="link" href="${BOOKING_URL}#tab-reviews" target="_blank" rel="noopener">Lire tous les avis</a></p>`;

const RULES = [
  ["Ouverture", SEASON_TEXT],
  ["Arrivée", "De 16h à 20h. Nous ne pouvons pas vous accueillir après 20h : prévenez-nous de votre heure d'arrivée."],
  ["Départ", "De 8h30 à 11h."],
  ["À l'arrivée", "Une pièce d'identité avec photo et une carte de crédit vous sont demandées."],
  ["Enfants", esc(rules.enfants)],
  ["Lit bébé", esc(rules.lit_bebe)],
  ["Lit d'appoint", esc(rules.lit_appoint)],
  ["Animaux", esc(rules.animaux)],
  ["Calme", "Pas de bruit de 23h à 7h. Les fêtes et événements ne sont pas autorisés."],
];
const list = (rows, cls = "specs") => `<dl class="${cls}">${rows.map(([term, detail]) => `<div><dt>${term}</dt><dd>${detail}</dd></div>`).join("")}</dl>`;

const FAQ = [
  ["Comment réserver ?", `Envoyez vos dates avec le formulaire, ou appelez le ${contact.telephone_affiche}. Nous vous répondons avec les logements libres et le tarif. Rien n'est réservé avant votre accord.`],
  ["Le petit-déjeuner est-il compris ?", "Non. Il est proposé sur demande, en supplément, et se prend en terrasse."],
  ["La piscine est-elle chauffée ?", "Oui, à partir du mois de juin. Elle a une partie peu profonde."],
  ["Faut-il une voiture ?", "Nous le conseillons pour aller à la plage et dans les villages. Le parking de l'Auberge est privé et gratuit."],
  ["Quelles sont les conditions d'annulation ?", "Elles varient selon le logement et la période. Nous vous les donnons avec notre réponse, avant toute confirmation."],
  ["Comment payer sur place ?", "En espèces. Nous vous indiquons les autres moyens de paiement avec notre réponse."],
];
const faqBlock = () => `<div class="accordion">${FAQ.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`;

const ADDRESS_QUERY = encodeURIComponent(`${contact.adresse}, ${contact.code_postal} ${contact.ville}, France`);
const nearby = around.a_proximite_source_booking;
const DISTANCES = [
  ["Plages", [["Pampelonne, accès le plus proche", "1 km"], ...Object.entries(nearby.plages).filter(([name]) => name !== "Plage de Pampelonne")]],
  ["Villages et sites", [["Village de Ramatuelle", "4 km"], ["Saint-Tropez", "6 km"], ...Object.entries(nearby.lieux)]],
  ["Restaurants", Object.entries(nearby.restaurants)],
  ["Aéroports et gare", Object.entries(site.situation.temps_de_trajet_minutes).map(([name, min]) => [name, `${min} min`])],
];
const locationBlock = () => `<div class="map" data-map>
    <iframe title="Carte : ${esc(contact.adresse)}, ${contact.ville}" referrerpolicy="no-referrer-when-downgrade" data-src="https://maps.google.com/maps?q=${ADDRESS_QUERY}&z=13&output=embed" hidden></iframe>
    <div class="map__ask">
      <address>${contact.adresse}<br>${contact.code_postal} ${contact.ville}</address>
      <button class="btn btn--outline" type="button" data-load-map>Afficher la carte Google</button>
      <a class="link" href="https://www.google.com/maps/dir/?api=1&destination=${ADDRESS_QUERY}" target="_blank" rel="noopener">Itinéraire</a>
    </div>
  </div>
  <div class="distances">${DISTANCES.map(([title, rows]) => `<div><h3>${title}</h3>${list(rows, "distance")}</div>`).join("")}</div>`;

const askBand = (base) => `<section class="wrap section ask">
  <h2>Quand voulez-vous venir ?</h2>
  <p>Envoyez-nous vos dates : nous vous répondons avec les logements libres et le tarif. Vous pouvez aussi appeler le ${phoneLink()}.</p>
  <a class="btn" href="${base}contact.html">${CTA}</a>
</section>`;

const lodgingLd = {
  "@context": "https://schema.org", "@type": "BedAndBreakfast", name: site.nom, url: SITE_URL,
  description: "Hôtel de charme avec piscine chauffée à Ramatuelle, à 6 km de Saint-Tropez et 1 km de la plage de Pampelonne.",
  telephone: contact.telephone, email: contact.email, image: `${SITE_URL}/${PHOTO.hero}`,
  address: { "@type": "PostalAddress", streetAddress: contact.adresse, postalCode: contact.code_postal, addressLocality: contact.ville, addressCountry: "FR" },
  checkinTime: "16:00", checkoutTime: "11:00", petsAllowed: true, numberOfRooms: ROOMS.length, sameAs: [contact.instagram, BOOKING_URL],
  amenityFeature: services.points_forts.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
};
const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) };

/* ---------- Pages ---------- */
const home = () => layout({
  page: "index.html",
  title: "Hôtel de charme avec piscine près de Saint-Tropez | Auberge de l'Oumède, Ramatuelle",
  desc: "Sept chambres et suites avec terrasse dans les vignes de Ramatuelle, à 1 km de la plage de Pampelonne et 6 km de Saint-Tropez. Piscine chauffée, parking gratuit.",
  jsonld: [lodgingLd, faqLd],
  body: `<section class="hero" data-hero>
  <div class="hero__photo">${photo("", PHOTO.hero, HERO_ALT, { eager: true })}</div>
  <div class="wrap hero__in">
    <h1>${esc(site.accroche)}</h1>
    <p class="lead">${esc(site.sous_accroche)}</p>
    <a class="btn btn--lg hero__open" href="contact.html" data-open-search aria-controls="recherche" aria-expanded="false">${CTA}</a>
    <form class="search" id="recherche" action="contact.html" method="get" data-search ${SEASON} aria-label="${CTA}">
      ${DATE_INPUTS}
      ${dateField("h-a", "a", "Arrivée")}
      ${dateField("h-d", "d", "Départ")}
      ${guestsField("h-p")}
      ${roomField("h-c")}
      <button class="btn" type="submit">${CTA}</button>
    </form>
  </div>
</section>

<section class="section wrap" aria-labelledby="h-chambres">
  <h2 id="h-chambres">Chambres et suites</h2>
  <div class="rooms rooms--home">
    ${ROOMS.map((r) => roomCard(r, "")).join("")}
    <p class="rooms__compare"><a class="link" href="chambres.html#comparatif">Comparer les sept logements</a></p>
  </div>
</section>

<section class="section section--muted" aria-labelledby="h-maison"><div class="wrap house">
  <div class="house__text">
    <h2 id="h-maison">${esc(site.presentation.titre)}</h2>
    ${site.presentation.texte.map((p) => `<p>${esc(p)}</p>`).join("")}
    <p><a class="link" href="services.html">Piscine, petit-déjeuner et jardin</a></p>
  </div>
  ${photo("", PHOTO.terrace, "Terrasse d'une chambre, à l'ombre d'une vigne vierge et d'un olivier", { sizes: "(max-width: 860px) 100vw, 60vw" })}
  ${photo("", PHOTO.breakfastTable, "Table de petit-déjeuner dressée en terrasse", { sizes: "(max-width: 860px) 50vw, 30vw" })}
  ${photo("", PHOTO.view, "Escalier de pierre qui descend vers la piscine", { sizes: "(max-width: 860px) 50vw, 30vw" })}
</div></section>

<section class="section wrap" id="avis" aria-labelledby="h-avis">
  <h2 id="h-avis">Ce qu'en disent les clients</h2>
  ${quotesBlock()}
</section>

<section class="section wrap rule" aria-labelledby="h-situation">
  <h2 id="h-situation">Où nous sommes</h2>
  <p class="lead">${esc(site.situation.texte)}</p>
  ${locationBlock()}
</section>

<section class="section wrap rule columns" id="bon-a-savoir">
  <div><h2>Avant de venir</h2>${list(RULES)}</div>
  <div><h2>Questions fréquentes</h2>${faqBlock()}</div>
</section>`,
});

const roomsPage = () => layout({
  page: "chambres.html",
  title: "Chambres et suites avec terrasse près de Saint-Tropez | Auberge de l'Oumède",
  desc: "Sept logements de 25 à 57 m² avec terrasse privative, à 1 km de la plage de Pampelonne : chambres doubles, chambre triple, studio, suite junior et suite pour quatre.",
  body: `${pageHead("Chambres et suites", "Chambres et suites", "Quatre chambres, un studio et deux suites, de 25 à 57 m². Tous ont une terrasse privative, la climatisation et le Wi-Fi.")}
<div class="wrap roomlist">${ROOMS.map((r) => `<article>
  <a href="chambres/${r.slug}.html" tabindex="-1" aria-hidden="true">${photo("", COVERS.get(r.slug), "", { sizes: "(max-width: 760px) 100vw, 50vw" })}</a>
  <div>
    <h2><a href="chambres/${r.slug}.html">${esc(r.nom)}</a></h2>
    <p>${esc(r.description)}</p>
    ${list([["Surface", `${r.surface_m2} m²`], ["Personnes", String(r.personnes_max)], ["Vue", viewFrom(r)]])}
  </div>
</article>`).join("")}</div>
<section class="section section--muted" id="comparatif" aria-labelledby="h-cmp"><div class="wrap">
  <h2 id="h-cmp">Comparer les sept logements</h2>
  <div class="tablewrap" tabindex="0" role="region" aria-label="Tableau comparatif des logements"><table class="table">
    <thead><tr><th scope="col">Logement</th><th scope="col">Surface</th><th scope="col">Personnes</th><th scope="col">Couchage</th><th scope="col">Cuisine</th><th scope="col">De plain-pied</th>${SHOW_PRICES ? '<th scope="col">Dès</th>' : ""}</tr></thead>
    <tbody>${ROOMS.map((r) => `<tr><th scope="row"><a class="link" href="chambres/${r.slug}.html">${esc(r.nom)}</a></th><td>${r.surface_m2} m²</td><td>${r.personnes_max}</td><td>${r.lits.join("<br>")}</td><td>${kitchenOf(r) ?? "Non"}</td><td>${groundFloor(r) ? "Oui" : "Non"}</td>${SHOW_PRICES ? `<td>${priceOf(r)} €</td>` : ""}</tr>`).join("")}</tbody>
  </table></div>
</div></section>
${askBand("")}`,
});

function roomPage(room) {
  const base = "../";
  const photos = roomPhotos(room);
  const shown = photos.slice(0, photos.length >= 5 ? 5 : 3);
  const others = ROOMS.filter((r) => r !== room).sort((a, b) => Math.abs(a.surface_m2 - room.surface_m2) - Math.abs(b.surface_m2 - room.surface_m2)).slice(0, 4);
  const specs = [
    ["Numéro", numberOf(room)],
    ["Surface", `${room.surface_m2} m²`],
    ["Personnes", String(room.personnes_max)],
    ["Couchage", room.lits.join("<br>")],
    ["Terrasse", "Privative"],
    ["Vue", viewFrom(room)],
    ...(groundFloor(room) ? [["Étage", "Rez-de-chaussée"]] : []),
  ];
  const equipment = [...new Set([...room.equipements, ...room.equipements_hotel])].filter((e) => e !== "Terrasse");
  return layout({
    page: `chambres/${room.slug}.html`, base, ogImage: photos[0],
    requestHref: `contact.html?chambre=${room.slug}`,
    title: `${room.nom}, ${room.surface_m2} m² avec terrasse | Auberge de l'Oumède, Ramatuelle`,
    desc: room.description,
    jsonld: {
      "@context": "https://schema.org", "@type": "HotelRoom", name: room.nom, description: room.description,
      floorSize: { "@type": "QuantitativeValue", value: room.surface_m2, unitCode: "MTK" },
      occupancy: { "@type": "QuantitativeValue", maxValue: room.personnes_max }, bed: room.lits.join(", "),
      amenityFeature: room.equipements.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
      containedInPlace: { "@type": "BedAndBreakfast", name: site.nom },
    },
    body: `<div class="wrap pagehead">
  ${crumbs(base, ["Chambres et suites", "chambres.html"], [esc(room.nom)])}
  <h1>${esc(room.nom)}</h1>
</div>
<div class="wrap gallery gallery--${shown.length}">
  ${shown.map((file, i) => `<button type="button" data-open-gallery="${i}" aria-label="Agrandir la photo ${i + 1} sur ${photos.length}">${photo(base, file, `${room.nom}, photo ${i + 1}`, { eager: i === 0, sizes: i === 0 ? "(max-width: 760px) 100vw, 60vw" : "(max-width: 760px) 100vw, 25vw" })}</button>`).join("")}
  <button class="btn btn--secondary gallery__all" type="button" data-open-gallery="0">Voir les ${photos.length} photos</button>
</div>
<div class="wrap detail">
  <div>
    <p class="lead">${esc(room.description)}</p>
    ${list(specs)}
    <h2>Équipements</h2>
    <ul class="equipment">${equipment.map((e) => `<li>${icon(iconFor(e))}${esc(e)}</li>`).join("")}</ul>
    <h2>Avant de venir</h2>
    ${list(RULES)}
  </div>
  <form class="card request" action="../contact.html" method="get" data-search ${SEASON} aria-label="${CTA}">
    ${SHOW_PRICES ? `<p>Dès ${priceOf(room)} € la nuit</p>` : ""}
    <input type="hidden" name="chambre" value="${room.slug}">
    ${DATE_INPUTS}
    <div class="request__dates">${dateField("b-a", "a", "Arrivée")}${dateField("b-d", "d", "Départ")}</div>
    ${guestsField("b-p", room.personnes_max)}
    ${breakfastField("b-pd")}
    <button class="btn" type="submit">${CTA}</button>
    <p class="muted" data-nights data-empty="Nous vous répondons avec le tarif. Rien à payer maintenant."></p>
  </form>
</div>
<section class="section section--muted" aria-labelledby="h-autres"><div class="wrap">
  <h2 id="h-autres">Les autres logements</h2>
  <div class="rooms">${others.map((r) => roomCard(r, base)).join("")}</div>
</div></section>
<dialog class="lightbox" id="photos" aria-label="Photos : ${esc(room.nom)}">
  <div class="lightbox__top"><span><span data-lb-count>1</span> / ${photos.length}</span><button class="btn btn--ghost btn--icon" type="button" data-close aria-label="Fermer les photos">${icon("close")}</button></div>
  <div class="lightbox__track" tabindex="0">${photos.map((file, i) => `<figure>${photo(base, file, `${room.nom}, photo ${i + 1}`)}</figure>`).join("")}</div>
  <button class="btn btn--ghost btn--icon lightbox__prev" type="button" data-lb="-1" aria-label="Photo précédente">${icon("arrow")}</button>
  <button class="btn btn--ghost btn--icon lightbox__next" type="button" data-lb="1" aria-label="Photo suivante">${icon("arrow")}</button>
</dialog>`,
  });
}

const servicesPage = () => layout({
  page: "services.html",
  title: "Hôtel avec piscine chauffée et petit-déjeuner près de Saint-Tropez | Auberge de l'Oumède",
  desc: "Piscine chauffée dès juin, petit-déjeuner continental en terrasse, jardin, parking et Wi-Fi gratuits à l'Auberge de l'Oumède, à Ramatuelle.",
  body: `${pageHead("Services", services.sous_titre, services.texte)}
<div class="wrap features">${services.services.map((s, i) => `<article${i === 0 ? ' id="petit-dejeuner"' : ""}>
  ${photo("", SERVICE_PHOTOS[i], s.titre, { sizes: "(max-width: 760px) 100vw, 60vw" })}
  <div><h2>${esc(s.titre)}</h2><p>${esc(s.texte)}</p></div>
</article>`).join("")}</div>
${askBand("")}`,
});

const aroundPage = () => layout({
  page: "ramatuelle.html",
  title: "Que faire autour de Saint-Tropez : Pampelonne, Ramatuelle | Auberge de l'Oumède",
  desc: "Plage de Pampelonne, marchés, sentier du littoral, Voiles de Saint-Tropez : les sorties et les distances depuis l'Auberge de l'Oumède, à Ramatuelle.",
  body: `${pageHead("Saint-Tropez et alentours", around.titre, around.texte)}
<div class="wrap outings">
  ${around.activites.map((a) => `<article><h2>${esc(a.titre)}</h2><p>${esc(a.texte)} <a class="link" href="${a.lien.replace(/^http:/, "https:")}" target="_blank" rel="noopener">${esc(a.lien_texte)}</a></p></article>`).join("")}
  ${around.evenements.map((e) => `<article><h2>${esc(e.titre)}</h2><p>${esc(e.quand)}. ${esc(e.texte)}</p></article>`).join("")}
</div>
<section class="section wrap" id="acces" aria-labelledby="h-acces">
  <h2 id="h-acces">Venir à l'Auberge</h2>
  <p class="lead">${esc(site.situation.texte)}</p>
  ${locationBlock()}
</section>
${askBand("")}`,
});

const TERMS = "Nous vous les donnons avec notre réponse, avant toute confirmation.";
const contactPage = () => layout({
  page: "contact.html",
  title: "Réserver un hôtel de charme près de Saint-Tropez | Auberge de l'Oumède",
  desc: `Envoyez vos dates à l'Auberge de l'Oumède : nous répondons avec les logements libres et le tarif. ${contact.adresse}, ${contact.code_postal} ${contact.ville}. ${contact.telephone_affiche}.`,
  body: `${pageHead("Contact", CTA, "Dites-nous quand vous voulez venir. Nous vous répondons avec les logements libres et le tarif, et rien n'est réservé avant votre accord.")}
<div class="wrap detail">
  <form id="resa" class="form" ${SEASON} data-to="${contact.email}"${site.formulaire_endpoint ? ` data-endpoint="${site.formulaire_endpoint}"` : ""} novalidate>
    ${DATE_INPUTS}
    ${dateField("c-a", "a", "Arrivée")}
    ${dateField("c-d", "d", "Départ")}
    ${guestsField("c-p")}
    ${roomField("c-c")}
    <div class="field"><label class="label" for="c-n">Nom et prénom</label><input class="input" id="c-n" name="nom" autocomplete="name" required><p class="err">Indiquez votre nom.</p></div>
    <div class="field"><label class="label" for="c-e">E-mail</label><input class="input" id="c-e" type="email" name="email" autocomplete="email" required><p class="err">Indiquez un e-mail valide.</p></div>
    <div class="field full"><label class="label" for="c-t">Téléphone (facultatif)</label><input class="input" id="c-t" type="tel" name="tel" autocomplete="tel"></div>
    <div class="field full"><label class="label" for="c-m">Message (facultatif)</label><textarea class="input" id="c-m" name="message" rows="4" aria-describedby="c-mh"></textarea><p class="muted" id="c-mh">Par exemple votre heure d'arrivée, un lit bébé, un chien ou une plage à réserver.</p></div>
    <div class="full">${breakfastField("c-pd")}</div>
    <p class="full form__summary" aria-live="polite" hidden></p>
    <div class="full"><button class="btn btn--lg" type="submit">${CTA}</button></div>
    ${site.formulaire_endpoint ? "" : '<p class="full muted">Votre messagerie s\'ouvre avec la demande déjà écrite : il reste à l\'envoyer.</p>'}
    <div class="full form__ok" role="status" tabindex="-1" hidden><p>Votre demande est prête dans votre messagerie. Si elle ne s'est pas ouverte, écrivez-nous à ${mailLink} ou appelez le ${phoneLink()}.</p></div>
  </form>
  <aside>
    ${list([
      ["Téléphone", phoneLink()],
      ["E-mail", mailLink],
      ["Adresse", `${contact.adresse}<br>${contact.code_postal} ${contact.ville}`],
      ["Arrivée", "De 16h à 20h"],
      ["Départ", "De 8h30 à 11h"],
      ...(rules.delai_reponse ? [["Réponse", esc(rules.delai_reponse)]] : []),
      ["Acompte et annulation", rules.acompte && rules.annulation_directe ? `${esc(rules.acompte)}<br>${esc(rules.annulation_directe)}` : TERMS],
      ["Réserver en ligne", `<a class="link" href="${BOOKING_URL}" target="_blank" rel="noopener">Booking.com</a>, pour une confirmation immédiate`],
    ])}
  </aside>
</div>
<section class="section wrap rule" aria-labelledby="h-trouver">
  <h2 id="h-trouver">Où nous sommes</h2>
  ${locationBlock()}
</section>`,
});

const legalPage = () => layout({
  page: "mentions-legales.html",
  title: "Mentions légales | Auberge de l'Oumède",
  desc: "Mentions légales du site de l'Auberge de l'Oumède à Ramatuelle.",
  body: `<div class="wrap pagehead prose">
  ${crumbs("", ["Mentions légales"])}
  <h1>Mentions légales</h1>
  <h2>Éditeur du site</h2>
  <p>${esc(site.nom)}<br>${contact.adresse}, ${contact.code_postal} ${contact.ville}, ${contact.pays}<br>${phoneLink()}<br>${mailLink}</p>
  <p>À compléter avant la mise en ligne : raison sociale, numéro SIRET, directeur de la publication et hébergeur.</p>
  <h2>Données personnelles</h2>
  <p>Nous utilisons les informations du formulaire pour répondre à votre demande de séjour. Nous ne les revendons pas et ne les utilisons pas pour de la publicité. Vous pouvez demander leur suppression par e-mail.</p>
  <h2>Avis clients</h2>
  <p>Les notes et extraits d'avis viennent de Booking.com (relevé du 18 novembre 2026).</p>
</div>`,
});

const notFound = () => layout({
  page: "404.html", base: "/",
  title: "Page introuvable | Auberge de l'Oumède",
  desc: "Page introuvable.",
  body: `<div class="wrap pagehead"><h1>Page introuvable</h1><p class="lead">Cette adresse n'existe pas ou a changé.</p><a class="btn" href="/index.html">Retour à l'accueil</a></div>`,
});

const NBSP = String.fromCharCode(160);
const keepUnits = (html) => html.replace(/>[^<]+</g, (t) => t.replace(/(\d) (?=(km|m²|cm|min|€|personnes?|nuits?|ans)(?![a-zà-ÿ]))/g, `$1${NBSP}`));
const write = (file, text) => { const out = path.join(ROOT, file); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, file.endsWith(".html") ? keepUnits(text) : text); };
const PAGES = [
  ["index.html", home()],
  ["chambres.html", roomsPage()],
  ...ROOMS.map((r) => [`chambres/${r.slug}.html`, roomPage(r)]),
  ["services.html", servicesPage()],
  ["ramatuelle.html", aroundPage()],
  ["contact.html", contactPage()],
];
for (const [file, html] of [...PAGES, ["mentions-legales.html", legalPage()], ["404.html", notFound()]]) write(file, html.replaceAll("@@PICTO@@", file.includes("/") ? "../assets/picto/" : "assets/picto/"));
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(([file]) => `  <url><loc>${SITE_URL}/${file === "index.html" ? "" : file}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`${PAGES.length + 2} pages générées`);
