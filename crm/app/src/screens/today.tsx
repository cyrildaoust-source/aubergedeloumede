import type { ReactNode } from "react";
import { CheckIcon, ChevronRightIcon, PlusIcon, UsersIcon, XIcon } from "lucide-react";

import { Allergy } from "@/components/allergy";
import { PageHeader } from "@/components/page";
import { RoomPhoto } from "@/components/room-photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { CHECKS, OFFERS, ROOMS, TODAY, type Stay } from "@/data";
import { addDays, dayMonth, eur, plural } from "@/lib/format";
import { arrive, leave } from "@/lib/movements";
import { cn } from "@/lib/utils";
import { claims } from "@/payments";
import { useSheet } from "@/sheets";
import { bill, isGone, isReady, roomOf, useCaisse } from "@/store";

type Task = { key: string; title: string; note?: string; urgent?: boolean; done?: boolean; href?: string; onClick?: () => void };

function Movement({ stay: s }: { stay: Stay }) {
  const store = useCaisse();
  const open = useSheet();
  const guest = store.client(s.cl), leaving = s.au === TODAY, { due } = bill(s, store.article);
  const finished = leaving ? s.parti : s.reelle;
  const when = leaving ? (s.parti ? `Parti à ${s.parti}` : `Part à ${s.depart ?? "11:00"}`) : s.reelle ? `Arrivé à ${s.reelle}` : `Arrive à ${s.prevue ?? "16:00"}`;

  return (
    <article className="relative flex flex-col overflow-hidden rounded-xl bg-card">
      <RoomPhoto room={s.room} className={cn("aspect-[2/1] w-full", finished && "opacity-50")} />
      <Badge variant={finished ? "outline" : leaving ? "warning" : "pool"} className="absolute top-3 left-3 px-3 py-1.5 text-base tabular-nums">{when}</Badge>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h2 className="text-xl leading-tight font-semibold"><a href={`#sejour-${s.id}`} className="after:absolute after:inset-0 focus-visible:outline-2">{guest.nom}</a></h2>
          <p className="mt-1 flex items-center gap-3 text-muted-foreground">{roomOf(s.room).nom}<span className="flex items-center gap-1.5" aria-label={plural(s.ad + s.enf, "personne")}><UsersIcon aria-hidden className="size-4" />{s.ad + s.enf}</span></p>
        </div>
        {!finished && (
          <div className="relative z-10 mt-auto grid">
            {leaving && due > 0 ? <Button onClick={() => open({ kind: "pay", stay: s })}>Encaisser {eur(due)}</Button>
              : leaving ? <Button variant="outline" onClick={() => leave(store, s)}>Départ fait</Button>
              : <Button variant="outline" onClick={() => arrive(store, s)}>Arrivée faite</Button>}
          </div>
        )}
      </div>
    </article>
  );
}

function TaskRow({ task: t }: { task: Task }) {
  const body: ReactNode = (
    <>
      <span aria-hidden className={cn("grid size-6 shrink-0 place-content-center rounded-full border-2 border-input", t.urgent && "border-destructive", t.done && "border-primary bg-primary text-primary-foreground")}>{t.done && <CheckIcon className="size-4" />}</span>
      <span className={cn("min-w-0 flex-1 text-base", t.done ? "text-muted-foreground line-through" : "font-medium")}>{t.title}</span>
      {!t.done && t.note && <span className={cn("shrink-0 tabular-nums", t.urgent ? "font-semibold text-destructive" : "text-muted-foreground")}>{t.note}</span>}
      {!t.done && t.href && <ChevronRightIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />}
    </>
  );
  const look = "-mx-3 flex min-h-14 w-[calc(100%+1.5rem)] items-center gap-3 rounded-lg px-3 py-2 text-left focus-visible:outline-2";
  if (t.done) return <li className={look}>{body}<span className="sr-only">Fait</span></li>;
  return <li>{t.href ? <a href={t.href} className={cn(look, "hover:bg-muted")}>{body}</a> : <button type="button" onClick={t.onClick} className={cn(look, "hover:bg-muted")}>{body}</button>}</li>;
}

function RoomTile({ id }: { id: string }) {
  const { rooms, stays, client } = useCaisse();
  const h = rooms[id], ready = isReady(h), count = CHECKS.filter(([k]) => h[k]).length;
  const s = stays.find((x) => x.room === id && x.du <= TODAY && x.au > TODAY);
  return (
    <a href="#chambres" className={cn("grid min-h-28 min-w-0 content-between gap-3 rounded-lg p-4 last:col-span-2 focus-visible:outline-2", ready ? "bg-success-soft" : "bg-card hover:bg-accent")}>
      <span className="min-w-0"><span className="block leading-tight font-semibold">{roomOf(id).nom}</span><span className="block truncate text-muted-foreground">{s ? client(s.cl).nom : "Libre"}</span></span>
      {ready ? <span className="flex items-center gap-1.5 font-medium text-success"><CheckIcon aria-hidden className="size-4" />Prête</span>
        : <span className="grid gap-1.5"><span className="font-medium">À faire</span><span aria-label={`${count} sur 3`} className="flex gap-1">{CHECKS.map(([k]) => <i key={k} className={cn("h-1.5 flex-1 rounded-full", h[k] ? "bg-primary" : "bg-border")} />)}</span></span>}
    </a>
  );
}

export function Today() {
  const store = useCaisse();
  const { stays, client, rooms, requests, done, article, commit, withDone, withClient, withLine, disputes, stay } = store;
  const open = useSheet();

  const time = (s: Stay) => (s.au === TODAY ? s.parti ?? s.depart ?? "11:00" : s.reelle ?? s.prevue ?? "16:00");
  const movements = stays.filter((s) => s.du === TODAY || s.au === TODAY).sort((a, b) => time(a).localeCompare(time(b)));
  const tonight = stays.filter((s) => s.du <= TODAY && s.au > TODAY);
  const toPrepare = ROOMS.filter((r) => !isReady(rooms[r.id])).length;
  const waiting = requests.filter((r) => r.status === "new").length;
  const mark = (key: string, message: string) => ({ done: Boolean(done[key]), onClick: () => commit(message, withDone(key)) });

  const tasks: Task[] = [
    ...disputes.filter((d) => d.status === "open").map((d): Task => ({ key: `litige${d.id}`, title: `Répondre au litige de ${client(stay(d.stay)!.cl).nom}`, note: `Avant le ${dayMonth(d.limite)}`, urgent: true, href: "#paiements" })),
    // Arrivées d'aujourd'hui et de demain dont les nuits auraient déjà dû être payées.
    ...stays.filter((s) => s.du >= TODAY && s.du <= addDays(TODAY, 1)).flatMap((s) => claims(s, bill(s, article)).filter((d) => d.state === "late").map((d): Task => ({
      key: `arrivee${s.id}${d.kind}`, title: `Nuits à encaisser, ${client(s.cl).nom}`, note: eur(d.left), urgent: true,
      ...(s.du === TODAY ? { onClick: () => open({ kind: "pay", stay: s, amount: d.left }) } : { href: `#sejour-${s.id}` }),
    }))),
    ...stays.filter((s) => s.au < TODAY && (bill(s, article).due > 0 || done[`regle:${s.id}`])).map((s): Task => {
      const { due } = bill(s, article);
      return { key: `retard${s.id}`, title: `Paiement en retard, ${client(s.cl).nom}`, note: eur(due), urgent: due > 0, done: !due, onClick: () => open({ kind: "pay", stay: s }) };
    }),
    { key: "demandes", title: "Répondre aux demandes", note: String(waiting), done: !waiting, href: "#demandes" },
    { key: "chambres", title: "Préparer les chambres", note: String(toPrepare), done: !toPrepare, href: "#chambres" },
    ...stays.filter((s) => s.au === TODAY).map((s): Task => ({ key: `avis${s.id}`, title: `Demander un avis à ${client(s.cl).nom}`, ...mark(`${s.id}:avis`, "Avis demandé") })),
    ...stays.filter((s) => s.au === addDays(TODAY, 1)).map((s): Task => ({ key: `carte${s.id}`, title: `Déposer la carte, ${roomOf(s.room).nom}`, note: "Ce soir", ...mark(`${s.id}:carte`, "Carte déposée") })),
  ];
  const offers = OFFERS.map((o) => ({ ...o, s: stay(o.stay)! })).filter((o) => !isGone(o.s) && !done[`offre:${o.id}`]);

  return (
    <>
      <PageHeader title="Jeudi 16 juillet">
        <Button onClick={() => open({ kind: "booking" })}><PlusIcon />Réserver</Button>
      </PageHeader>
      {tonight.map((s) => <Allergy key={s.id} client={client(s.cl)} room={roomOf(s.room).nom} />)}
      <div className="grid gap-4 md:grid-cols-3">{movements.map((s) => <Movement key={s.id} stay={s} />)}</div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader className="mb-1"><CardTitle>À faire</CardTitle></CardHeader>
          <ul>{tasks.map((t) => <TaskRow key={t.key} task={t} />)}</ul>
        </Card>
        <div className="grid content-start gap-4">
        {offers.length > 0 && (
          <Card>
            <CardHeader className="mb-1"><CardTitle>À proposer</CardTitle></CardHeader>
            <ul>
              {offers.map((o) => {
                const guest = client(o.s.cl), a = article(o.article), key = `offre:${o.id}`;
                return (
                  <li key={o.id} className="flex min-h-14 items-center gap-2 py-2">
                    <p className="min-w-0 flex-1 text-base leading-snug"><span className="font-medium">{a.label}</span><span className="block text-[15px] text-muted-foreground">{guest.nom}, {eur(a.prix * o.q)}</span></p>
                    <Button variant="ghost" size="icon" aria-label={`${guest.nom} a refusé : ${a.label}`} onClick={() => commit("Refus noté", { ...withClient(guest.id, { refus: [...guest.refus, a.label] }), ...withDone(key) })}><XIcon className="size-5" /></Button>
                    <Button variant="outline" size="icon" aria-label={`Ajouter à la note de ${guest.nom} : ${a.label}`} onClick={() => commit("Ajouté à la note", { ...withLine(o.s, a.id, o.q), ...withClient(guest.id, { acc: [...guest.acc, a.label] }), ...withDone(key) })}><PlusIcon className="size-5" /></Button>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
          <section aria-label="Chambres" className="grid grid-cols-2 gap-3 sm:grid-cols-4">{ROOMS.map((r) => <RoomTile key={r.id} id={r.id} />)}</section>
        </div>
      </div>
    </>
  );
}
