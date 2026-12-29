import { Fragment, useState } from "react";

import { PageHeader } from "@/components/page";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ROOMS, SOURCES, TODAY, type Source } from "@/data";
import { addDays, dayMonth, dayOfMonth, eur, plural, weekday } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSheet } from "@/sheets";
import { bill, isGone, nights, useCaisse } from "@/store";

const Dot = ({ src }: { src: Source }) => <i aria-hidden className="inline-block size-2.5 shrink-0 rounded-full" style={{ background: `var(--${src})` }} />;

export function Planning() {
  const { stays, client, article } = useCaisse();
  const open = useSheet();
  const [span, setSpan] = useState(innerWidth < 1280 ? 7 : 14);
  const days = Array.from({ length: span }, (_, i) => addDays(TODAY, i - (span === 7 ? 1 : 4)));
  const first = days[0], end = addDays(days[span - 1], 1);
  const taken = (room: string, d: string) => stays.some((s) => s.room === room && s.du <= d && s.au > d);
  const free = ROOMS.reduce((n, r) => n + days.filter((d) => !taken(r.id, d)).length, 0);

  return (
    <>
      <PageHeader title="Planning" description={`Du ${dayMonth(first)} au ${dayMonth(days[span - 1])}, ${Math.round((1 - free / (ROOMS.length * span)) * 100)} % d'occupation, ${plural(free, "nuit libre", "nuits libres")}. Touchez un jour libre pour réserver.`}>
        <ToggleGroup type="single" value={String(span)} onValueChange={(v) => v && setSpan(+v)} aria-label="Période">
          <ToggleGroupItem value="7">1 semaine</ToggleGroupItem>
          <ToggleGroupItem value="14">2 semaines</ToggleGroupItem>
        </ToggleGroup>
        <Button onClick={() => open({ kind: "booking" })}>Nouvelle réservation</Button>
      </PageHeader>
      <div className="overflow-x-auto rounded-lg border bg-card">
        <div className="grid" style={{ gridTemplateColumns: `148px repeat(${span}, minmax(${span === 7 ? 84 : 64}px, 1fr))`, gridTemplateRows: `48px repeat(${ROOMS.length}, 60px)` }}>
          <div className="sticky left-0 z-20 border-r bg-card" style={{ gridArea: "1 / 1" }} />
          {days.map((d, i) => (
            <div key={d} className={cn("grid place-content-center text-sm text-muted-foreground tabular-nums", d === TODAY && "bg-accent font-semibold text-foreground")} style={{ gridArea: `1 / ${i + 2}` }}>
              {weekday(d)} {dayOfMonth(d)}
            </div>
          ))}
          {ROOMS.map((r, row) => (
            <Fragment key={r.id}>
              <div className="sticky left-0 z-20 grid content-center border-t border-r bg-card px-3" style={{ gridArea: `${row + 2} / 1` }}>
                <span className="font-medium whitespace-nowrap">{r.nom}</span>
                <span className="text-sm text-muted-foreground tabular-nums">{eur(r.prix)}</span>
              </div>
              {days.map((d, i) => {
                const style = { gridArea: `${row + 2} / ${i + 2}` }, look = cn("border-t border-l first-of-type:border-l-0", d === TODAY && "bg-accent");
                return taken(r.id, d)
                  ? <div key={d} className={look} style={style} />
                  : <button key={d} type="button" className={cn(look, "hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2")} style={style} aria-label={`Réserver ${r.nom} le ${dayMonth(d)}`} onClick={() => open({ kind: "booking", room: r.id, du: d })} />;
              })}
              {stays.filter((s) => s.room === r.id && s.du < end && s.au > first).map((s) => {
                const from = s.du < first ? 0 : days.indexOf(s.du), to = s.au >= end ? span : days.indexOf(s.au);
                const overdue = isGone(s) && bill(s, article).due > 0;
                return (
                  <a key={s.id} href={`#sejour-${s.id}`} style={{ gridArea: `${row + 2} / ${from + 2} / auto / ${to + 2}` }}
                    className={cn("z-10 m-1.5 flex min-w-0 items-center gap-2 overflow-hidden rounded-md border border-input bg-background px-2 hover:border-foreground focus-visible:outline-2", isGone(s) && "text-muted-foreground", overdue && "border-destructive/60")}>
                    <Dot src={s.src} />
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate font-medium">{client(s.cl).nom}</span>
                      <span className={cn("block truncate text-sm", overdue ? "text-destructive" : "text-muted-foreground")}>{overdue ? "Paiement en retard" : `${plural(nights(s), "nuit")}, ${s.ad + s.enf}\u00a0pers.`}</span>
                    </span>
                  </a>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        {(Object.keys(SOURCES) as Source[]).map((k) => <li key={k} className="flex items-center gap-2"><Dot src={k} />{SOURCES[k]}</li>)}
      </ul>
    </>
  );
}
