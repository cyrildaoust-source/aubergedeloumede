import { createContext, use, useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  CATALOGUE, CHECKS, CITY_TAX, CLIENTS, DISPUTES, HOUSEKEEPING, NOW, REQUESTS, ROOMS, SEASONS, STAYS, TODAY,
  type Article, type Category, type Client, type Dispute, type Housekeeping, type LinkKind, type Request, type Season, type Stay,
} from "@/data";
import { dayMonth, nightsBetween } from "@/lib/format";

type State = {
  /** Tous les séjours, y compris annulés. Les écrans lisent `stays`, sans les annulés. */
  allStays: Stay[];
  disputes: Dispute[];
  seasons: Season[];
  clients: Client[];
  requests: Request[];
  rooms: Record<string, Housekeeping>;
  catalogue: Record<Category, Article[]>;
  /** Gestes notés, avec leur heure : « 9:avis », « allergie:rossi », « offre:martin ». */
  done: Record<string, string>;
};

const initial: State = { allStays: STAYS, disputes: DISPUTES, seasons: SEASONS, clients: CLIENTS, requests: REQUESTS, rooms: HOUSEKEEPING, catalogue: CATALOGUE, done: {} };

function useStore() {
  const [state, setState] = useState(initial);
  const byId = <T extends { id: unknown }>(list: T[], id: T["id"], patch: Partial<T>) => list.map((x) => (x.id === id ? { ...x, ...patch } : x));

  return {
    ...state,
    stays: state.allStays.filter((s) => !s.annule),
    client: (id: string) => state.clients.find((c) => c.id === id)!,
    stay: (id: number) => state.allStays.find((s) => s.id === id),
    article: (id: string) => Object.values(state.catalogue).flat().find((a) => a.id === id)!,

    /** Applique un changement, l'annonce, et propose de l'annuler. */
    commit(message: string, change: Partial<State>) {
      const before = Object.fromEntries(Object.keys(change).map((k) => [k, state[k as keyof State]])) as Partial<State>;
      setState((s) => ({ ...s, ...change }));
      toast(message, { id: "caisse", duration: 6000, action: { label: "Annuler", onClick: () => setState((s) => ({ ...s, ...before })) } });
    },
    withStay: (id: number, patch: Partial<Stay>) => ({ allStays: byId(state.allStays, id, patch) }),
    withDispute: (id: number, status: Dispute["status"]) => ({ disputes: byId(state.disputes, id, { status }) }),
    withLink: (s: Stay, kind: LinkKind) => ({
      allStays: byId(state.allStays, s.id, { liens: { ...s.liens, [kind]: s.liens?.[kind] ? { ...s.liens[kind], relance: TODAY } : { envoye: TODAY } } }),
    }),
    withClient: (id: string, patch: Partial<Client>) => ({ clients: byId(state.clients, id, patch) }),
    withRequest: (id: number, answer: string) => ({ requests: byId(state.requests, id, { status: "answered", answer }) }),
    withRoom: (id: string, patch: Partial<Housekeeping>) => ({ rooms: { ...state.rooms, [id]: { ...state.rooms[id], ...patch } } }),
    withDone: (key: string) => ({ done: { ...state.done, [key]: NOW } }),
    withLine(stay: Stay, article: string, q: number) {
      return { allStays: byId(state.allStays, stay.id, { lignes: [...stay.lignes, { id: article, q, d: "16/07" }] }) };
    },
  };
}

export type Store = ReturnType<typeof useStore>;
const StoreContext = createContext<Store | null>(null);

export const StoreProvider = ({ children }: { children: ReactNode }) => <StoreContext value={useStore()}>{children}</StoreContext>;
export const useCaisse = () => use(StoreContext)!;

export const roomOf = (id: string) => ROOMS.find((r) => r.id === id)!;
export const nights = (s: Stay) => nightsBetween(s.du, s.au);
export const isFree = (stays: Stay[], room: string, du: string, au: string) => !stays.some((s) => s.room === room && s.du < au && s.au > du);
export const isReady = (h: Housekeeping) => CHECKS.every(([k]) => h[k]);
export const isGone = (s: Stay) => Boolean(s.parti || s.annule) || s.au < TODAY;

const cents = (n: number) => Math.round(n * 100) / 100;

export function bill(s: Stay, article: Store["article"]) {
  const n = nights(s), room = roomOf(s.room);
  const lines = s.lignes.map((l) => ({ ...l, label: article(l.id).label, prix: article(l.id).prix, amount: l.q * article(l.id).prix }));
  const rooms = n * room.prix, tax = cents(s.ad * n * CITY_TAX), extras = lines.reduce((a, l) => a + l.amount, 0);
  const total = s.annule ? s.annule.du : cents(rooms + tax + extras), paid = cents(s.pay.reduce((a, p) => a + p.amount, 0));
  return { lines, rooms, tax, extras, total, paid, due: cents(Math.max(0, total - paid)) };
}
export type Bill = ReturnType<typeof bill>;

export function stayStatus(s: Stay): { label: string; variant: "outline" | "success" | "warning" | "pool" } {
  if (s.annule) return { label: s.annule.par === "absent" ? "Non venu" : "Annulé", variant: "outline" };
  if (s.parti) return { label: `Parti à ${s.parti}`, variant: "outline" };
  if (s.au < TODAY) return { label: `Parti le ${dayMonth(s.au)}`, variant: "outline" };
  if (s.au === TODAY) return { label: "Départ aujourd'hui", variant: "warning" };
  if (s.du > TODAY) return { label: "À venir", variant: "outline" };
  if (s.du === TODAY && !s.reelle) return { label: "Arrivée aujourd'hui", variant: "pool" };
  return { label: "En séjour", variant: "success" };
}
