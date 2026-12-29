import { Allergy } from "@/components/allergy";
import { Details, PageHeader, Row, Rows, TextLink } from "@/components/page";
import { PaymentPlan, Proofs } from "@/components/stay-payments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableRow } from "@/components/ui/table";
import { CATEGORIES, CITY_TAX, NOW, SOURCES, STEPS, TODAY, type Category, type Stay } from "@/data";
import { dayMonth, eur, people, plural, range } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSheet } from "@/sheets";
import { bill, isGone, nights, roomOf, stayStatus, useCaisse } from "@/store";

function Bill({ stay }: { stay: Stay }) {
  const { article, client } = useCaisse();
  const open = useSheet();
  const b = bill(stay, article), n = nights(stay), room = roomOf(stay.room);
  const overdue = b.due > 0 && isGone(stay);
  const line = (key: string, label: string, detail: string, amount: string) => (
    <TableRow key={key}>
      <TableCell>{label}<span className="block text-sm text-muted-foreground">{detail}</span></TableCell>
      <TableCell className="text-right whitespace-nowrap">{amount}</TableCell>
    </TableRow>
  );
  return (
    <Card data-print>
      <CardHeader className="items-center"><CardTitle>Note du séjour</CardTitle><Button variant="outline" onClick={() => print()}>Imprimer</Button></CardHeader>
      <p className="mb-4 hidden print:block">Auberge de l'Oumède, 1035 chemin de l'Oumède, 83350 Ramatuelle<br />{client(stay.cl).nom}, {range(stay.du, stay.au)}, référence {stay.ref}</p>
      <Table>
        <TableBody>
          {stay.annule ? line("annulation", "Frais d'annulation", `Le ${dayMonth(stay.annule.date)}`, eur(b.total)) : <>
          {line("nuits", room.nom, `${plural(n, "nuit")} × ${eur(room.prix)}`, eur(b.rooms))}
          {line("taxe", "Taxe de séjour", `${plural(stay.ad, "adulte")} × ${plural(n, "nuit")} × ${eur(CITY_TAX)}`, eur(b.tax))}
          {b.lines.map((l, i) => line(String(i), l.label, `${l.q} × ${eur(l.prix)}, le ${l.d}`, eur(l.amount)))}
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
      <CardHeader><CardTitle>E-mails et attentions</CardTitle></CardHeader>
      <Rows>
        {STEPS.map((step) => {
          const date = step.date(stay), key = `${stay.id}:${step.id}`;
          const past = date < TODAY, today = date === TODAY;
          const state = step.auto ? (past ? "Envoyé le" : "Part le") : past ? "Fait le" : "Prévu le";
          return (
            <Row key={step.id} title={step.label} detail={`${step.auto ? "E-mail" : "En personne"}. ${step.detail}.`} muted={past || Boolean(done[key])}>
              {done[key] ? `Fait à ${done[key]}`
                : today && !step.auto ? <Button variant="outline" onClick={() => commit(`${step.label} : fait`, withDone(key))}>Fait</Button>
                : <span className="text-sm text-muted-foreground">{today ? "Part aujourd'hui" : `${state} ${dayMonth(date)}`}</span>}
            </Row>
          );
        })}
      </Rows>
    </Card>
  );
}

export function StayScreen({ stay: s }: { stay: Stay }) {
  const { client, commit, withStay, withRoom } = useCaisse();
  const open = useSheet();
  const guest = client(s.cl), room = roomOf(s.room), status = stayStatus(s);

  return (
    <>
      <div><TextLink href="#planning">Planning</TextLink></div>
      <PageHeader title={guest.nom} description={`${room.nom}, ${room.type.toLowerCase()}`}>
        <Badge variant={status.variant}>{status.label}</Badge>
        <Button asChild variant="outline"><a href={`#client-${guest.id}`}>Fiche client</a></Button>
      </PageHeader>
      <Allergy client={guest} />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="grid gap-5">
          <Card>
            <CardHeader><CardTitle>Séjour</CardTitle></CardHeader>
            <Details items={[
              ["Arrivée", `${dayMonth(s.du)}${s.reelle ? `, arrivé à ${s.reelle}` : s.prevue ? `, prévue à ${s.prevue}` : ""}`],
              ["Départ", `${dayMonth(s.au)}, ${s.parti ? `parti à ${s.parti}` : `avant ${s.depart ?? "11:00"}`}`],
              ["Nuits", nights(s)],
              ["Personnes", people(s.ad, s.enf)],
              ["Avec", guest.avec],
              ["Réservé par", SOURCES[s.src]],
              ["Référence", <span className="font-mono">{s.ref}</span>],
              ["Préférences", guest.prefs.join("\n")],
              ["Occasion", guest.occasion],
              ["Notes", guest.notes],
            ]} />
            {!isGone(s) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {s.du === TODAY && !s.reelle && <Button onClick={() => commit(`Arrivée notée à ${NOW}`, withStay(s.id, { reelle: NOW }))}>Arrivé</Button>}
                {s.au === TODAY && <Button variant="outline" onClick={() => commit(`Départ noté à ${NOW}. ${room.nom} est à préparer.`, { ...withStay(s.id, { parti: NOW }), ...withRoom(room.id, { draps: false, serv: false, mini: false, times: {}, note: `Libérée à ${NOW}, à refaire en entier` }) })}>Parti</Button>}
                <Button variant="outline" onClick={() => open({ kind: "times", stay: s })}>Changer l'horaire</Button>
              </div>
            )}
          </Card>
          {!s.annule && <Card>
            <CardHeader><CardTitle>Ajouter à la note</CardTitle></CardHeader>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(CATEGORIES) as Category[]).map((k) => <Button key={k} variant="outline" onClick={() => open({ kind: "add", stay: s, category: k })}>{CATEGORIES[k]}</Button>)}
            </div>
          </Card>}
          <Proofs stay={s} />
        </div>
        <div className="grid gap-5">
          <Bill stay={s} />
          <PaymentPlan stay={s} />
        </div>
      </div>
      {!s.annule && <Journey stay={s} />}
    </>
  );
}
