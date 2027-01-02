import { CheckIcon } from "lucide-react";

import { PageHeader } from "@/components/page";
import { CHECK_PICTO, Picto } from "@/components/picto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { CHECKS, NOW, ROOMS, TODAY, type Check } from "@/data";
import { cn } from "@/lib/utils";
import { useSheet } from "@/sheets";
import { isReady, useCaisse } from "@/store";

const SHORT: Record<Check, string> = { draps: "Draps", serv: "Serviettes", mini: "Minibar" };

export function Rooms() {
  const { stays, client, rooms, commit, withRoom } = useCaisse();
  const open = useSheet();

  const set = (id: string, keys: Check[], value: boolean, message: string) => {
    const room = rooms[id];
    const next = { ...room, times: { ...room.times } };
    for (const k of keys) { next[k] = value; next.times[k] = value ? NOW : undefined; }
    if (isReady(next)) next.note = "";
    else if (isReady(room)) next.note = "";
    commit(message, withRoom(id, next));
  };

  return (
    <>
      <PageHeader title="Chambres" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ROOMS.map((r) => {
          const h = rooms[r.id], count = CHECKS.filter(([k]) => h[k]).length;
          const s = stays.find((x) => x.room === r.id && x.du <= TODAY && x.au > TODAY && !x.parti) ?? stays.find((x) => x.room === r.id && x.au === TODAY && !x.parti);
          return (
            <Card key={r.id} className="flex flex-col">
              <CardHeader className="mb-0">
                <CardTitle>{r.nom}<span className="block text-base font-normal text-muted-foreground">{r.type}</span></CardTitle>
                <Badge variant={isReady(h) ? "success" : count ? "warning" : "outline"}>{isReady(h) ? "Prête" : count ? "En cours" : "À faire"}</Badge>
              </CardHeader>
              <p className="text-muted-foreground">{s ? `${client(s.cl).nom}${s.au === TODAY ? ", part aujourd'hui" : ""}` : "Libre ce soir"}</p>
              {!count && h.note && s?.au !== TODAY && <p className="text-muted-foreground">{h.note}</p>}
              <div className="mt-auto grid grid-cols-3 gap-2 py-4">
                {CHECKS.map(([k, label]) => (
                  <button key={k} type="button" aria-pressed={h[k]} aria-label={label} onClick={() => set(r.id, [k], !h[k], `${r.nom}, ${SHORT[k].toLowerCase()} ${h[k] ? "à refaire" : "fait"}`)}
                    className={cn("relative grid h-24 content-center justify-items-center gap-1 rounded-lg text-sm font-medium focus-visible:outline-2", h[k] ? "bg-success-soft text-success" : "bg-muted hover:bg-accent")}>
                    {h[k] && <CheckIcon aria-hidden className="absolute top-2 right-2 size-4" />}
                    <Picto name={CHECK_PICTO[k]} />{SHORT[k]}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Button className="flex-1" variant={isReady(h) ? "outline" : "default"} onClick={() => {
                  const value = !isReady(h);
                  set(r.id, CHECKS.map(([k]) => k).filter((k) => h[k] !== value), value, value ? `${r.nom} prête` : `${r.nom} à refaire`);
                }}>{isReady(h) ? "À refaire" : "Tout est fait"}</Button>
                {s && <Button variant="outline" onClick={() => open({ kind: "add", stay: s, category: "minibar" })}>Conso</Button>}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
