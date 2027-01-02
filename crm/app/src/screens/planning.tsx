import { Fragment, useState } from "react";

import { PageHeader } from "@/components/page";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PlusIcon } from "lucide-react";

import { ROOMS, TODAY, type Stay } from "@/data";
import { addDays, dayMonth, dayOfMonth, eur, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSheet } from "@/sheets";
import { bill, isGone, useCaisse } from "@/store";

type Look = "due" | "gone" | "here" | "next";
const LOOKS: Record<Look, [string, string]> = {
  here: ["En séjour", "bg-primary text-primary-foreground"],
  next: ["À venir", "bg-card text-pool shadow-[inset_0_0_0_1.5px_var(--pool)]"],
  gone: ["Parti", "bg-accent text-muted-foreground"],
  due: ["Paiement en retard", "bg-destructive-soft text-destructive"],
};
const lookOf = (s: Stay, due: number): Look => (isGone(s) ? (due > 0 ? "due" : "gone") : s.du < TODAY || s.reelle ? "here" : "next");

export function Planning() {
  const { stays, client, article } = useCaisse();
  const open = useSheet();
  const [span, setSpan] = useState(innerWidth < 1280 ? 7 : 14);
  const days = Array.from({ length: span }, (_, i) => addDays(TODAY, i - (span === 7 ? 1 : 4)));
  const first = days[0], end = addDays(days[span - 1], 1);
  const taken = (room: string, d: string) => stays.some((s) => s.room === room && s.du <= d && s.au > d);

  return (
    <>
      <PageHeader title="Planning">
        <ToggleGroup type="single" value={String(span)} onValueChange={(v) => v && setSpan(+v)} aria-label="Période">
          <ToggleGroupItem value="7">1 semaine</ToggleGroupItem>
          <ToggleGroupItem value="14">2 semaines</ToggleGroupItem>
        </ToggleGroup>
        <Button onClick={() => open({ kind: "booking" })}><PlusIcon />Réserver</Button>
      </PageHeader>
      <div className="overflow-x-auto rounded-xl bg-card">
        <div className="grid" style={{ gridTemplateColumns: `${innerWidth < 768 ? 156 : 220}px repeat(${span}, minmax(${span === 7 ? 84 : 64}px, 1fr))`, gridTemplateRows: `64px repeat(${ROOMS.length}, 60px)` }}>
          <div className="sticky left-0 z-20 bg-card" style={{ gridArea: "1 / 1" }} />
          {days.map((d, i) => (
            <div key={d} className={cn("grid place-content-center justify-items-center text-sm text-muted-foreground tabular-nums", d === TODAY && "text-foreground")} style={{ gridArea: `1 / ${i + 2}` }}>
              <span className="text-center">{weekday(d)}</span>
              <span className={cn("grid size-8 place-content-center rounded-full text-base font-medium text-foreground", d === TODAY && "bg-primary text-primary-foreground")}>{dayOfMonth(d)}</span>
            </div>
          ))}
          {ROOMS.map((r, row) => (
            <Fragment key={r.id}>
              <div className="sticky left-0 z-20 grid content-center border-t bg-card pr-2 pl-4" style={{ gridArea: `${row + 2} / 1` }}>
                <span className="flex items-baseline justify-between gap-2"><span className="font-medium whitespace-nowrap">{r.nom}</span><span className="text-sm text-muted-foreground tabular-nums">{eur(r.prix)}</span></span>
                <span className="truncate text-sm text-muted-foreground">{r.type}</span>
              </div>
              {days.map((d, i) => {
                const style = { gridArea: `${row + 2} / ${i + 2}` }, look = cn("border-t", d === TODAY && "bg-muted");
                return taken(r.id, d)
                  ? <div key={d} className={look} style={style} />
                  : <button key={d} type="button" className={cn(look, "hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2")} style={style} aria-label={`Réserver ${r.nom} le ${dayMonth(d)}`} onClick={() => open({ kind: "booking", room: r.id, du: d })} />;
              })}
              {stays.filter((s) => s.room === r.id && s.du < end && s.au > first).map((s) => {
                // La barre va du milieu du jour d'arrivée au milieu du jour de départ.
                const early = s.du < first, late = s.au >= end;
                const from = early ? 0 : days.indexOf(s.du), to = late ? span : days.indexOf(s.au) + 1;
                const half = `${50 / (to - from)}%`, look = lookOf(s, bill(s, article).due), name = client(s.cl).nom;
                return (
                  <a key={s.id} href={`#sejour-${s.id}`} aria-label={`${name}, ${LOOKS[look][0].toLowerCase()}`} title={name}
                    style={{ gridArea: `${row + 2} / ${from + 2} / auto / ${to + 2}`, marginLeft: early ? 0 : half, marginRight: late ? 0 : half }}
                    className={cn("z-10 my-2 flex min-w-0 items-center overflow-hidden rounded-full border-x-2 border-card px-3.5 font-medium hover:brightness-95 focus-visible:outline-2", early && "rounded-l-none", late && "rounded-r-none", LOOKS[look][1])}>
                    <span className="truncate">{name}</span>
                  </a>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {Object.values(LOOKS).map(([label, look]) => <li key={label} className="flex items-center gap-2"><i aria-hidden className={cn("h-4 w-7 rounded-full", look)} />{label}</li>)}
      </ul>
    </>
  );
}
