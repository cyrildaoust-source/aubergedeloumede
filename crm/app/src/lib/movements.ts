import { NOW, type Stay } from "@/data";
import type { Store } from "@/store";
import { roomOf } from "@/store";

export const arrive = ({ commit, withStay }: Store, s: Stay) => commit("Arrivée notée", withStay(s.id, { reelle: NOW }));

/** Le départ remet aussi la chambre à préparer. */
export const leave = ({ commit, withStay, withRoom }: Store, s: Stay) =>
  commit(`Départ noté, ${roomOf(s.room).nom} à préparer`, {
    ...withStay(s.id, { parti: NOW }),
    ...withRoom(s.room, { draps: false, serv: false, mini: false, times: {}, note: "" }),
  });
