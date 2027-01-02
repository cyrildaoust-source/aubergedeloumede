import { CheckIcon, PencilIcon, PlusIcon, PrinterIcon } from "lucide-react";

import { Allergy } from "@/components/allergy";
import { Facts, PageHeader } from "@/components/page";
import { CATEGORY_PICTO, Picto } from "@/components/picto";
import { RoomPhoto } from "@/components/room-photo";
import { PaymentPlan, Proofs } from "@/components/stay-payments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableRow } from "@/components/ui/table";
import { CATEGORIES, CITY_TAX, SOURCES, STEPS, TODAY, type Category, type Stay } from "@/data";
import { dayMonth, eur, plural, range } from "@/lib/format";
import { arrive, leave } from "@/lib/movements";
import { cn } from "@/lib/utils";
import { useSheet } from "@/sheets";
import { bill, isGone, nights, roomOf, stayStatus, useCaisse } from "@/store";

function Bill({ stay }: { stay: Stay }) {
  const { article, client } = useCaisse();
  const open = useSheet();
  const b = bill(stay, article), n = nights(stay), room = roomOf(stay.room);
  // Un même article pris plusieurs jours tient sur une ligne.
  const extras = [...new Set(b.lines.map((l) => l.id))].map((id) => {
    const same = b.lines.filter((l) => l.id === id);
    return { ...same[0], q: same.reduce((sum, l) => sum + l.q, 0), amount: same.reduce((sum, l) => sum + l.amount, 0) };
  });
  const overdue = b.due > 0 && isGone(stay);
  const line = (key: string, label: string, detail: string, amount: string) => (
    <TableRow key={key}>
      <TableCell>{label}<span className="block text-sm text-muted-foreground">{detail}</span></TableCell>
      <TableCell className="text-right whitespace-nowrap">{amount}</TableCell>
    </TableRow>
  );
  return (
    <Card data-print>
      <CardHeader className="items-center"><CardTitle>Note</CardTitle><Button variant="ghost" size="icon" aria-label="Imprimer la note" onClick={() => print()}><PrinterIcon className="size-5" /></Button></CardHeader>
      <p className="mb-4 hidden print:block">Auberge de l'Oumède, 1035 chemin de l'Oumède, 83350 Ramatuelle<br />{client(stay.cl).nom}, {range(stay.du, stay.au)}, référence {stay.ref}</p>
      <Table>
        <TableBody>
          {stay.annule ? line("annulation", "Frais d'annulation", `Le ${dayMonth(stay.annule.date)}`, eur(b.total)) : <>
          {line("nuits", room.nom, `${plural(n, "nuit")} × ${eur(room.prix)}`, eur(b.rooms))}
          {line("taxe", "Taxe de séjour", `${plural(stay.ad, "adulte")} × ${plural(n, "nuit")} × ${eur(CITY_TAX)}`, eur(b.tax))}
          {extras.map((l) => line(l.id, l.label, `${l.q} × ${eur(l.prix)}`, l.amount ? eur(l.amount) : "Offert"))}
          </>}
        </TableBody>
        <TableFooter>
          <TableRow className="border-0 font-semibold"><TableCell>Total</TableCell><TableCell className="text-right">{eur(b.total)}</TableCell></TableRow>
          {stay.pay.map((p, i) => <TableRow key={i} className="border-0 text-muted-foreground"><TableCell className="py-1">{p.label}</TableCell><TableCell className="py-1 text-right whitespace-nowrap">{p.amount < 0 ? "+" : "−"}{"\u00a0"}{eur(Math.abs(p.amount))}</TableCell></TableRow>)}
          <TableRow className={cn("border-0 text-lg font-semibold", overdue && "text-destructive")}>
            <TableCell>{overdue ? "Paiement en retard" : b.due ? "Reste à payer" : "Tout est réglé"}</TableCell>
            <TableCell className="text-right whitespace-nowrap">{eur(b.due)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
      {b.due > 0 && <Button className="mt-2 w-full" onClick={() => open({ kind: "pay", stay })}>{isGone(stay) ? "Enregistrer un paiement" : `Encaisser ${eur(b.due)}`}</Button>}
    </Card>
  );
}

function Journey({ stay }: { stay: Stay }) {
  const { done, commit, withDone } = useCaisse();
  return (
    <Card>
      <CardHeader className="mb-2"><CardTitle>Suivi</CardTitle></CardHeader>
      <ol className="grid gap-x-10 md:max-xl:grid-cols-2">
        {STEPS.map((step) => {
          const date = step.date(stay), key = `${stay.id}:${step.id}`, today = date === TODAY;
          const past = date < TODAY || Boolean(done[key]);
          return (
            <li key={step.id} className={cn("flex min-h-12 items-center gap-3", past && "text-muted-foreground")}>
              <span aria-hidden className={cn("grid size-6 shrink-0 place-content-center rounded-full border-2 border-input", past && "border-transparent bg-success-soft text-success")}>{past && <CheckIcon className="size-4" />}</span>
              <span className={cn("flex-1", !past && "font-medium")}>{step.label}</span>
              {today && !step.auto && !done[key]
                ? <Button variant="outline" onClick={() => commit("C'est noté", withDone(key))}>Fait</Button>
                : <span className="text-muted-foreground tabular-nums">{today ? "Aujourd'hui" : dayMonth(date)}</span>}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export function StayScreen({ stay: s }: { stay: Stay }) {
  const store = useCaisse();
  const open = useSheet();
  const guest = store.client(s.cl), room = roomOf(s.room), status = stayStatus(s), gone = isGone(s);
  const know = [...guest.prefs.filter((p) => !guest.allergie || !p.startsWith("Allergie")), guest.occasion, guest.notes].filter(Boolean);

  return (
    <>
      <PageHeader title={guest.nom} back={["#planning", "Retour au planning"]}>
        <Button asChild variant="outline"><a href={`#client-${guest.id}`}>Fiche client</a></Button>
      </PageHeader>
      <Allergy client={guest} />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <div className="grid gap-4">
          <Card className="overflow-hidden p-0 sm:p-0">
            <div className="relative">
              <RoomPhoto room={s.room} className="aspect-[5/2] w-full" />
              <Badge variant={status.variant} className="absolute top-3 left-3 px-3 py-1.5 text-base">{status.label}</Badge>
            </div>
            <div className="grid gap-5 p-5 sm:p-6">
              <h2 className="text-xl font-semibold">{room.nom}, {room.type}</h2>
              <Facts className="sm:grid-cols-4" items={[
                ["Arrivée", <>{dayMonth(s.du)}<br />{s.reelle ?? s.prevue}</>],
                ["Départ", <>{dayMonth(s.au)}<br />{s.parti ?? s.depart ?? "11:00"}</>],
                ["Durée", <>{plural(nights(s), "nuit")}<br />{plural(s.ad + s.enf, "personne")}</>],
                [SOURCES[s.src], <span className="font-mono text-sm wrap-anywhere">{s.ref}</span>],
              ]} />
              {!gone && (
                <div className="flex flex-wrap gap-2">
                  {s.du === TODAY && !s.reelle && <Button onClick={() => arrive(store, s)}>Arrivée faite</Button>}
                  {s.au === TODAY && <Button variant="outline" onClick={() => leave(store, s)}>Départ fait</Button>}
                  <Button variant="outline" onClick={() => open({ kind: "times", stay: s })}><PencilIcon />Horaires</Button>
                </div>
              )}
            </div>
          </Card>
          {know.length > 0 && (
            <Card>
              <CardHeader className="mb-2"><CardTitle>À savoir</CardTitle></CardHeader>
              <ul className="grid gap-1.5 text-base">{know.map((k) => <li key={k}>{k}</li>)}</ul>
            </Card>
          )}
          {!gone && !s.annule && (
            <section aria-label="Ajouter à la note" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(Object.keys(CATEGORIES) as Category[]).map((k) => (
                <button key={k} type="button" onClick={() => open({ kind: "add", stay: s, category: k })} className="relative grid min-h-28 content-center justify-items-center gap-2 rounded-xl bg-card p-3 font-medium hover:bg-accent focus-visible:outline-2">
                  <PlusIcon aria-hidden className="absolute top-3 right-3 size-4 text-muted-foreground" /><Picto name={CATEGORY_PICTO[k]} className="size-10 text-primary" />{CATEGORIES[k]}
                </button>
              ))}
            </section>
          )}
          {!s.annule && <div className="max-xl:hidden"><Journey stay={s} /></div>}
        </div>
        <div className="grid gap-4">
          <Bill stay={s} />
          <PaymentPlan stay={s} />
          <Proofs stay={s} />
          {!s.annule && <div className="xl:hidden"><Journey stay={s} /></div>}
        </div>
      </div>
    </>
  );
}
