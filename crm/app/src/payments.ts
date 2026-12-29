import { SEASONS, seasonOf, SOURCES, TODAY, type Client, type Dispute, type LinkKind, type Stay, type Terms } from "@/data";
import { addDays, dayMonth, eur, nightsBetween, plural, range } from "@/lib/format";
import { isGone, roomOf, type Bill } from "@/store";

/** Jours laissés pour payer le premier lien. */
const LINK_DAYS = 3;
export const termsOf = (s: Stay) => s.termes ?? seasonOf(SEASONS, s.du).termes;
const before = (n: number) => (n ? `${plural(n, "jour")} avant l'arrivée` : "à l'arrivée");
export const depositText = (t: Terms) => (t.acompte >= 100 ? "100 % des nuits à la réservation" : `${t.acompte} % à la réservation, solde ${before(t.solde)}`);
export const refundText = (t: Terms) => {
  const kept = t.acompte >= 100 ? "nuits gardées" : "acompte gardé";
  return t.gratuite === null ? `Pas de remboursement, ${kept}` : `Gratuite jusqu'à ${plural(t.gratuite, "jour")} avant, puis ${kept}`;
};

/** Plafond légal des paiements en espèces à un professionnel, selon le domicile fiscal du client. */
export const cashLimit = (c: Client) => (c.pays && c.pays !== "France" ? 10000 : 1000);
export const cashPaid = (s: Stay) => s.pay.filter((p) => /espèces/.test(p.label)).reduce((n, p) => n + p.amount, 0);

export const isDirect = (s: Stay) => s.src === "site" || s.src === "tel";
export const depositOf = (rooms: number, t: Terms) => Math.round((rooms * t.acompte) / 100);
/** Un seul lien, pour toutes les nuits : 100 % demandés, ou réservé trop tard pour deux paiements. */
export const singlePayment = (booked: string, du: string, t: Terms) => t.acompte >= 100 || booked >= addDays(du, -t.solde);

const cents = (n: number) => Math.round(n * 100) / 100;

export type DueKind = LinkKind | "plateforme" | "depart" | "annulation";
export type Due = { kind: DueKind; label: string; amount: number; left: number; date: string; state: "paid" | "late" | "waiting" | "todo" };

/** L'échéancier d'un séjour. Ce qui est déjà payé couvre les échéances dans l'ordre. */
export function schedule(s: Stay, b: Bill): Due[] {
  const plan: Omit<Due, "left" | "state">[] = [];
  if (s.annule) plan.push({ kind: "annulation", label: "Frais d'annulation", amount: b.total, date: s.annule.date });
  else if (!isDirect(s)) {
    const received = s.pay.filter((p) => p.plateforme).reduce((n, p) => n + p.amount, 0);
    const amount = received || cents(b.rooms + b.tax);
    plan.push({ kind: "plateforme", label: `Par ${SOURCES[s.src]}`, amount, date: s.du });
    plan.push({ kind: "depart", label: "Au départ", amount: cents(b.total - amount), date: s.au });
  } else {
    const booked = s.cree ?? TODAY, stayTotal = cents(b.rooms + b.tax), t = termsOf(s), deposit = depositOf(b.rooms, t);
    const first = [addDays(booked, LINK_DAYS), s.du].sort()[0];
    if (singlePayment(booked, s.du, t)) plan.push({ kind: "nuits", label: "Nuits", amount: stayTotal, date: first });
    else {
      plan.push({ kind: "acompte", label: "Acompte", amount: deposit, date: first });
      plan.push({ kind: "solde", label: "Solde des nuits", amount: cents(stayTotal - deposit), date: addDays(s.du, -t.solde) });
    }
    plan.push({ kind: "depart", label: "Extras, au départ", amount: b.extras, date: s.au });
  }
  let paid = b.paid;
  return plan.filter((p) => p.amount > 0).map((p) => {
    const used = Math.min(paid, p.amount), left = cents(p.amount - used);
    paid = cents(paid - used);
    const linked = p.kind in (s.liens ?? {});
    const late = p.kind !== "plateforme" && p.date < TODAY;
    return { ...p, left, state: left <= 0 ? "paid" : late ? "late" : linked || p.kind === "plateforme" ? "waiting" : "todo" };
  });
}

/** Ce qu'il faut réclamer : une ligne par échéance, ou une seule quand le client est parti. */
export function claims(s: Stay, b: Bill): Due[] {
  const open = schedule(s, b).filter((d) => d.state !== "paid");
  if (!isGone(s) || s.annule || open.length < 2) return open;
  return [{ kind: "depart", label: "Reste à payer", amount: b.due, left: b.due, date: s.au, state: "late" }];
}

export type CancelBy = "client" | "absent" | "auberge";
/** Selon les conditions du séjour : ce que l'Auberge garde, rend ou verse. La taxe de séjour n'est pas due sans séjour. */
export function cancellation(s: Stay, b: Bill, by: CancelBy) {
  const t = termsOf(s), free = by !== "absent" && t.gratuite !== null && nightsBetween(TODAY, s.du) >= t.gratuite;
  const fee = free ? 0 : depositOf(b.rooms, t);
  const owed = by === "auberge" ? 0 : fee;
  return {
    owed,
    refund: cents(Math.max(0, b.paid - owed)),
    left: cents(Math.max(0, owed - b.paid)),
    /** Même barème dans les deux sens : l'Auberge verse ce que le client aurait perdu. */
    compensation: by === "auberge" ? fee : 0,
  };
}

export type Proof = { key: "conditions" | "banque" | "piece" | "signature"; label: string; value?: string };
/** Pour un litige, seul compte l'accord donné sur le paiement contesté. */
export function proofs(s: Stay, d?: Dispute): Proof[] {
  const secured = s.pay.find((p) => p.auth && (!d || p.amount === d.amount));
  return [
    { key: "conditions", label: "Conditions acceptées", value: s.conditions && `Le ${dayMonth(s.conditions)}` },
    { key: "banque", label: "Paiement validé par le client", value: secured && (secured.d ? `Le ${dayMonth(secured.d)}` : "Oui") },
    { key: "piece", label: "Pièce d'identité vérifiée", value: s.piece && `Le ${dayMonth(s.piece)}` },
    { key: "signature", label: "Note signée au départ", value: s.signe && `Le ${dayMonth(s.signe)}` },
  ];
}

/** Le réseau Cartes Bancaires n'accepte pas de réponse des commerçants européens (documentation Stripe). */
export const canAnswer = (d: Dispute) => d.reseau !== "Cartes Bancaires";

export const REASONS: Record<Dispute["motif"], string> = {
  fraude: "Le client dit ne pas reconnaître le paiement",
  annulation: "Le client dit avoir annulé",
  service: "Le client conteste la prestation",
};

/** Le dossier à envoyer à la banque, en texte. */
export function caseFile(s: Stay, c: Client, b: Bill, d?: Dispute) {
  return [
    `Auberge de l'Oumède, séjour ${s.ref}`,
    d && `Litige de ${eur(d.amount)} reçu le ${dayMonth(d.recu)}, réponse avant le ${dayMonth(d.limite)}`,
    d && `Motif : ${REASONS[d.motif].toLowerCase()}`,
    "",
    `Client : ${[c.nom, c.email, c.tel].filter(Boolean).join(", ")}`,
    `Séjour : ${roomOf(s.room).nom}, ${range(s.du, s.au)}`,
    s.annule ? `${s.annule.par === "absent" ? "Client non venu, constaté" : "Annulé"} le ${dayMonth(s.annule.date)}` : s.reelle && `Arrivée constatée le ${dayMonth(s.du)} à ${s.reelle}`,
    s.parti && `Départ constaté le ${dayMonth(s.au)} à ${s.parti}`,
    "",
    isDirect(s) && `Paiement : ${depositText(termsOf(s))}`,
    isDirect(s) && `Annulation : ${refundText(termsOf(s)).toLowerCase()}`,
    `Total : ${eur(b.total)}`,
    ...s.pay.map((p) => `${p.label} : ${eur(p.amount)}${p.d ? `, le ${dayMonth(p.d)}` : ""}`),
    "",
    ...proofs(s, d).map((p) => `${p.label} : ${p.value?.toLowerCase() ?? "non enregistré"}`),
  ].filter((l) => l !== undefined && l !== false).join("\n");
}
