const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const DAY = 864e5;
const at = (d: string) => new Date(`${d}T12:00:00Z`);

export const addDays = (d: string, n: number) => new Date(at(d).getTime() + n * DAY).toISOString().slice(0, 10);
export const nightsBetween = (du: string, au: string) => Math.round((at(au).getTime() - at(du).getTime()) / DAY) || 0;
export const weekday = (d: string) => JOURS[at(d).getUTCDay()];
export const dayOfMonth = (d: string) => at(d).getUTCDate();
const ordinal = (d: string) => (dayOfMonth(d) === 1 ? "1er" : dayOfMonth(d));
export const dayMonth = (d: string) => `${ordinal(d)}\u00a0${MOIS[at(d).getUTCMonth()]}`;
export const range = (du: string, au: string) =>
  `du ${du.slice(0, 7) === au.slice(0, 7) ? ordinal(du) : dayMonth(du)} au ${dayMonth(au)}`;
export const eur = (n: number) =>
  `${n.toLocaleString("fr-FR", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}\u00a0€`;
export const plural = (n: number, one: string, many = `${one}s`) => `${n}\u00a0${n > 1 ? many : one}`;
export const people = (ad: number, enf: number) => plural(ad, "adulte") + (enf ? `, ${plural(enf, "enfant")}` : "");
