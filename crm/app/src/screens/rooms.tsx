import { PageHeader } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CHECKS, NOW, ROOMS, TODAY, type Check } from "@/data";
import { useSheet } from "@/sheets";
import { isReady, useCaisse } from "@/store";

export function Rooms() {
  const { stays, client, rooms, commit, withRoom } = useCaisse();
  const open = useSheet();
  const ready = ROOMS.filter((r) => isReady(rooms[r.id])).length;

  const set = (id: string, keys: Check[], value: boolean, message: string) => {
    const room = rooms[id];
    const next = { ...room, times: { ...room.times } };
    for (const k of keys) { next[k] = value; next.times[k] = value ? NOW : undefined; }
    if (isReady(next)) next.note = `Prête à ${NOW}`;
    else if (isReady(room)) next.note = "À refaire";
    commit(message, withRoom(id, next));
  };

  return (
    <>
      <PageHeader title="Chambres" description={`Ménage du jeudi 16 juillet. ${ready} prêtes sur ${ROOMS.length}.`} />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {ROOMS.map((r) => {
          const h = rooms[r.id], count = CHECKS.filter(([k]) => h[k]).length;
          const s = stays.find((x) => x.room === r.id && x.du <= TODAY && x.au > TODAY && !x.parti) ?? stays.find((x) => x.room === r.id && x.au === TODAY && !x.parti);
          return (
            <Card key={r.id} className="flex flex-col">
              <CardHeader className="mb-1">
                <CardTitle>{r.nom}</CardTitle>
                <Badge variant={isReady(h) ? "success" : count ? "warning" : "outline"}>{isReady(h) ? "Prête" : count ? `En cours, ${count} sur 3` : "À préparer"}</Badge>
              </CardHeader>
              <CardDescription>{s ? `${client(s.cl).nom}${s.au === TODAY ? ", part aujourd'hui" : ""}` : "Libre ce soir"}</CardDescription>
              <CardDescription>{h.note}</CardDescription>
              <div className="my-3 flex-1">
                {CHECKS.map(([k, label]) => (
                  <label key={k} className="flex min-h-11 items-center gap-3">
                    <Checkbox checked={h[k]} onCheckedChange={(v) => set(r.id, [k], v === true, `${r.nom} : ${label.toLowerCase()}${v ? "" : ", décoché"}`)} />
                    <span className="flex-1">{label}</span>
                    {h.times?.[k] && <span className="text-sm text-muted-foreground tabular-nums">{h.times[k]}</span>}
                  </label>
                ))}
              </div>
              <div className="flex gap-2">
                <Button className="flex-1" variant={isReady(h) ? "outline" : "default"} onClick={() => {
                  const value = !isReady(h);
                  set(r.id, CHECKS.map(([k]) => k).filter((k) => h[k] !== value), value, value ? `${r.nom} prête` : `${r.nom} à refaire`);
                }}>{isReady(h) ? "À refaire" : "Chambre prête"}</Button>
                {s && <Button variant="outline" onClick={() => open({ kind: "add", stay: s, category: "minibar" })}>Minibar</Button>}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
