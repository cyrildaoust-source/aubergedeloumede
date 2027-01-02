// Les mails types de l'Oumède. Un champ entre accolades est à remplir avant l'envoi.
const MAPS = "https://www.google.com/maps/dir/?api=1&destination=Auberge%20de%20l%27Oum%C3%A8de%2C%201035%20chemin%20de%20l%27Oum%C3%A8de%2C%2083350%20Ramatuelle";
const stay = { stay: [["Arrivée", "{arrivée}", "de 16 h à 20 h"], ["Départ", "{départ}", "de 8 h 30 à 11 h"]] };

/** Les conditions de la caisse (crm/app/src/data.ts, SEASONS), choisies d'après le mois d'arrivée. */
const CONDITIONS = {
  ete: "Les nuits sont payées en totalité à la réservation. Elles ne sont pas remboursables.",
  reste: "Un acompte de 50 % est payé à la réservation, et le solde 14 jours avant l'arrivée. L'annulation est gratuite jusqu'à 30 jours avant l'arrivée. Ensuite, l'acompte est gardé.",
};
export const conditionsFor = (arrival = "") => (!/[a-zéû]{3}|\/\d/i.test(arrival.replace(/lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche/gi, "")) ? "" : /juil|ao[uû]t|\/0?[78]\b/i.test(arrival) ? CONDITIONS.ete : CONDITIONS.reste);

export const FIELDS = [
  { key: "prénom", label: "Prénom du client", example: "Hélène" },
  { key: "logement", label: "Logement", example: "Chambre Double Supérieure" },
  { key: "arrivée", label: "Arrivée", example: "mardi 18 août" },
  { key: "départ", label: "Départ", example: "samedi 22 août" },
  { key: "prix", label: "Prix du séjour", example: "880 €" },
  { key: "conditions", label: "Paiement et annulation", example: "Se remplit d'après l'arrivée", long: true },
  { key: "autres dates", label: "Autres dates libres", example: "du 23 au 27 août" },
  { key: "lien avis Google", label: "Lien des avis Google", example: "https://g.page/r/…" },
  { key: "signature", label: "Votre prénom", example: "" },
];

export const MAILS = [
  { id: "disponible", name: "C'est libre", when: "Réponse à une demande", photo: "terrasse",
    subject: "{logement} est libre du {arrivée} au {départ}", title: "C'est libre à vos dates",
    body: ["Bonjour {prénom},", "Merci pour votre demande. Voici le séjour que nous vous proposons.",
      stay, { facts: [["Logement", "{logement}"], ["Prix", "{prix}"]] },
      "Pour réserver, répondez à ce message ou appelez-nous."], button: ["Appeler l'Auberge", "tel:+33494441111"] },
  { id: "complet", name: "C'est complet", when: "Réponse à une demande", photo: "pergola",
    subject: "Vos dates à l'Oumède", title: "Nous sommes complets à ces dates",
    body: ["Bonjour {prénom},", "Merci pour votre demande. Il ne nous reste rien du {arrivée} au {départ}.",
      "Nous avons de la place {autres dates}. Si cela vous convient, répondez à ce message et nous vous gardons une chambre."] },
  { id: "confirmation", name: "Séjour confirmé", when: "Dès la réservation", photo: "piscine",
    subject: "Votre séjour à l'Oumède est réservé", title: "Votre séjour est réservé",
    body: ["Bonjour {prénom},", "Nous avons hâte de vous accueillir.", stay, { facts: [["Logement", "{logement}"], ["Prix", "{prix}"]] },
      "Vous recevrez l'itinéraire la veille de votre arrivée. D'ici là, nous répondons à vos questions à cette adresse.",
      { note: ["Paiement et annulation", "{conditions}"] }] },
  { id: "preparer", name: "Préparer le séjour", when: "7 jours avant", photo: "parasols",
    subject: "Votre séjour approche, trois questions", title: "On prépare votre arrivée",
    body: ["Bonjour {prénom},", "Nous vous attendons le {arrivée}. Répondez-nous en quelques mots :",
      { list: ["À quelle heure pensez-vous arriver ? Nous accueillons de 16 h à 20 h, et aucune arrivée n'est possible après 20 h.", "Voulez-vous le petit-déjeuner en terrasse ? Il est servi sur demande, en supplément.", "Souhaitez-vous de l'aide pour réserver une plage à Pampelonne ?"] },
      "Prenez vos maillots : la piscine est chauffée dès juin."] },
  { id: "demain", name: "À demain", when: "Veille de l'arrivée", photo: "piscine",
    subject: "À demain à l'Oumède", title: "À demain",
    body: ["Bonjour {prénom},", "Nous vous attendons demain entre 16 h et 20 h.",
      { facts: [["Adresse", "1035 chemin de l'Oumède, 83350 Ramatuelle, par la route des plages"], ["Parking", "Gratuit, sur place"], ["À prévoir", "Une pièce d'identité et une carte bancaire"], ["En retard ?", "04 94 44 11 11"]] }],
    button: ["Ouvrir l'itinéraire", MAPS] },
  { id: "tout-va-bien", name: "Tout se passe bien ?", when: "Lendemain de l'arrivée", photo: "serviettes",
    subject: "Tout se passe bien ?", title: "Bien dormi ?",
    body: ["Bonjour {prénom},", "S'il manque quelque chose dans {logement}, répondez à ce message ou passez nous voir. Nous nous en occupons aujourd'hui."] },
  { id: "idees", name: "Idées de sorties", when: "Troisième jour", photo: "parasols",
    subject: "Nos idées pour demain", title: "Que faire demain ?",
    body: ["Bonjour {prénom},",
      { facts: [["Le marché", "Ramatuelle le jeudi et le dimanche. Saint-Tropez le mardi et le samedi."], ["Marcher", "Le sentier du littoral, de Pampelonne au cap Camarat."], ["Se baigner au calme", "L'Escalet, à 5 km. Gigaro, à 8 km."]] },
      "Dites-nous ce qui vous tente, nous vous aidons à réserver."] },
  { id: "depart", name: "Avant votre départ", when: "Veille du départ", photo: "petit-dejeuner",
    subject: "Votre départ demain", title: "Déjà demain",
    body: ["Bonjour {prénom},", "Les départs se font de 8 h 30 à 11 h. Nous préparons votre note pour demain matin.",
      "Si vous partez plus tôt, dites-le-nous ce soir."] },
  { id: "merci", name: "Merci", when: "2 jours après", photo: "pergola",
    subject: "Merci de votre visite", title: "Merci de votre visite",
    body: ["Bonjour {prénom},", "Nous avons été heureux de vous recevoir. Un avis de deux lignes aide beaucoup une petite maison comme la nôtre.",
      "Et si quelque chose n'allait pas, répondez-nous directement. Nous lisons tout."], button: ["Laisser un avis", "{lien avis Google}"] },
  { id: "saison", name: "La saison revient", when: "5 mois après", photo: "piscine",
    subject: "La saison revient à l'Oumède", title: "La saison revient",
    body: ["Bonjour {prénom},", "Nous gardons un bon souvenir de votre séjour. Si vous pensez revenir, écrivez-nous vos dates, nous vous répondons directement."],
    button: ["Demander un séjour", "https://aubergedeloumede.com/contact.html"], stop: true },
];

const esc = (s) => s.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/(\d) (h|km|€)/g, "$1\u00a0$2").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Rend un mail en tableaux et styles en ligne, lisible dans Gmail, Outlook et Apple Mail. */
export function render(mail, { values = {}, photos = "", mark = false, colors: c }) {
  const raw = (s) => s.replace(/\{([^}]+)\}/g, (all, k) => values[k]?.trim() || all);
  const fill = (s) => esc(raw(s)).replace(/\{([^}]+)\}/g, (all) => (mark ? `<span style="background:${c.warningSoft};color:${c.warning}">${all}</span>` : all));
  const sans = "font-family:Inter,'Helvetica Neue',Helvetica,Arial,sans-serif", serif = "font-family:'Cormorant Garamond',Georgia,'Times New Roman',serif";
  const p = (s, end = 18) => `<p style="margin:0 0 ${end}px;${sans};font-size:16px;line-height:25px;color:${c.ink}">${s}</p>`;
  const facts = (rows) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 24px">${rows.map(([k, v]) => `<tr><td width="124" valign="top" style="padding:12px 12px 12px 0;border-top:1px solid ${c.border};${sans};font-size:14px;line-height:24px;color:${c.muted}">${esc(k)}</td><td valign="top" style="padding:12px 0;border-top:1px solid ${c.border};${sans};font-size:16px;line-height:24px;color:${c.ink}">${fill(v)}</td></tr>`).join("")}</table>`;
  const list = (items) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 10px">${items.map((t, i) => `<tr><td width="34" valign="top" style="padding:0 0 14px;${serif};font-size:26px;line-height:26px;color:${c.olive}">${i + 1}</td><td valign="top" style="padding:0 0 14px;${sans};font-size:16px;line-height:25px;color:${c.ink}">${fill(t)}</td></tr>`).join("")}</table>`;
  // Les deux dates côte à côte, séparées par un filet.
  const dates = (rows) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:10px 0 0">${`<tr>${rows.map(([k, v, h], i) => `<td width="50%" valign="top" style="padding:${i ? "4px 0 20px 24px" : "4px 16px 20px 0"};${i ? `border-left:1px solid ${c.border};` : ""}${sans};font-size:14px;line-height:22px;color:${c.muted}">${esc(k)}<br><span style="font-variant-numeric:lining-nums;${serif};font-size:26px;line-height:30px;font-weight:600;color:${c.ink}">${fill(v)}</span><br>${esc(h)}</td>`).join("")}</tr>`}</table>`;
  const note = ([title, text]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:10px 0 24px"><tr><td bgcolor="${c.stone}" style="background:${c.stone};padding:20px 24px;${sans};font-size:15px;line-height:23px;color:${c.ink}"><b style="font-weight:600">${esc(title)}</b><br>${fill(text)}</td></tr></table>`;
  const body = mail.body.map((b) => (typeof b === "string" ? p(fill(b)) : b.stay ? dates(b.stay) : b.facts ? facts(b.facts) : b.note ? note(b.note) : list(b.list))).join("\n");
  const button = mail.button ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 28px"><tr><td bgcolor="${c.olive}" style="background:${c.olive};border-radius:999px"><a href="${esc(raw(mail.button[1]))}" style="display:inline-block;padding:14px 26px;${sans};font-size:16px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${esc(mail.button[0])}</a></td></tr></table>` : "";
  const photo = photos && mail.photo ? `<tr><td style="padding:0 0 36px"><img src="${photos[mail.photo] ?? `${photos}${mail.photo}.jpg`}" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>` : "";
  const foot = `${sans};font-size:14px;line-height:23px;color:#ffffff`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.stone}" style="background:${c.stone}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:600px;background:#ffffff">
<tr><td style="padding:32px 36px 0;${serif};font-size:28px;line-height:32px;font-weight:600;color:${c.olive}">L'Oumède</td></tr>
<tr><td style="padding:44px 36px ${photo ? 32 : 24}px"><h1 style="margin:0;font-variant-numeric:lining-nums;${serif};font-size:46px;line-height:46px;font-weight:600;color:${c.ink}">${fill(mail.title)}</h1></td></tr>
${photo}
<tr><td style="padding:0 36px 12px">
${body}
${button}
${p(`${mail.stop ? "À bientôt" : "Bien à vous"},<br>${fill("{signature}")}`, 28)}
</td></tr>
<tr><td bgcolor="${c.olive}" style="background:${c.olive};padding:28px 36px 30px;${foot}">Auberge de l'Oumède<br>1035 chemin de l'Oumède, 83350 Ramatuelle<br><a href="tel:+33494441111" style="color:#ffffff">04 94 44 11 11</a> &nbsp; <a href="https://www.instagram.com/aubergedeloumedehome" style="color:#ffffff">Instagram</a>${mail.stop ? "<br>Pour ne plus recevoir ce message, répondez « stop »." : ""}</td></tr>
</table></td></tr></table>`;
}

export const subject = (mail, values = {}) => mail.subject.replace(/\{([^}]+)\}/g, (all, k) => values[k]?.trim() || all);
export const plain = (mail, values = {}) => {
  const f = (s) => s.replace(/\{([^}]+)\}/g, (all, k) => values[k]?.trim() || all);
  return [...mail.body.map((b) => (typeof b === "string" ? f(b) : b.stay ? b.stay.map(([k, v, h]) => `${k} : ${f(v)}, ${h}`).join("\n") : b.facts ? b.facts.map(([k, v]) => `${k} : ${f(v)}`).join("\n") : b.note ? `${b.note[0]}\n${f(b.note[1])}` : b.list.map((t) => `- ${f(t)}`).join("\n"))),
    ...(mail.button ? [`${mail.button[0]} : ${f(mail.button[1])}`] : []), `${mail.stop ? "À bientôt" : "Bien à vous"},\n${f("{signature}")}\nAuberge de l'Oumède, 04 94 44 11 11`,
    ...(mail.stop ? ["Pour ne plus recevoir ce message, répondez « stop »."] : [])].join("\n\n");
};
