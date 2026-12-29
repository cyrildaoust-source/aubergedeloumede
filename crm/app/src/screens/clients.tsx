import { useState } from "react";

import { Allergy } from "@/components/allergy";
import { Details, PageHeader, Row, Rows, TextLink } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PAST_STAYS, SOURCES, type Client } from "@/data";
import { eur, plural, range } from "@/lib/format";
import { useSheet } from "@/sheets";
import { bill, nights, roomOf, stayStatus, useCaisse } from "@/store";

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function Clients() {
  const { clients, stays, article } = useCaisse();
  const [q, setQ] = useState("");
  const rows = clients
    .filter((c) => plain(c.nom).includes(plain(q.trim())))
    .map((c) => {
      const own = stays.filter((s) => s.cl === c.id).sort((a, b) => b.du.localeCompare(a.du));
      return { c, last: own[0], paid: c.total + own.reduce((n, s) => n + bill(s, article).paid, 0) };
    })
    .sort((a, b) => b.c.sejours - a.c.sejours || b.paid - a.paid);

  return (
    <>
      <PageHeader title="Clients" description={`${clients.length} clients cette saison.`}>
        <Input type="search" placeholder="Chercher un nom" aria-label="Chercher un client" value={q} onChange={(e) => setQ(e.target.value)} className="sm:w-64" />
      </PageHeader>
      {rows.length ? (
        <Card>
          <Table>
            <TableHeader><tr className="border-b"><TableHead>Nom</TableHead><TableHead className="max-sm:hidden">Pays</TableHead><TableHead>Dernier séjour</TableHead><TableHead className="text-right max-sm:hidden">Séjours</TableHead><TableHead className="text-right">Payé</TableHead></tr></TableHeader>
            <TableBody>
              {rows.map(({ c, last, paid }) => (
                <TableRow key={c.id} className="relative hover:bg-muted">
                  <TableCell className="font-medium sm:whitespace-nowrap"><a href={`#client-${c.id}`} className="after:absolute after:inset-0 focus-visible:outline-2">{c.nom}</a></TableCell>
                  <TableCell className="whitespace-nowrap max-sm:hidden">{c.pays}</TableCell>
                  <TableCell className="sm:whitespace-nowrap">{last && `${roomOf(last.room).nom}, ${range(last.du, last.au)}`}</TableCell>
                  <TableCell className="text-right max-sm:hidden">{c.sejours}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">{paid ? eur(paid) : ""}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : <p>Aucun client à ce nom.</p>}
    </>
  );
}

export function ClientScreen({ client: c }: { client: Client }) {
  const { allStays, article } = useCaisse();
  const open = useSheet();
  const own = allStays.filter((s) => s.cl === c.id), past = PAST_STAYS[c.id] ?? [];
  return (
    <>
      <div><TextLink href="#clients">Clients</TextLink></div>
      <PageHeader title={c.nom} description={[c.pays, c.sejours > 1 ? `${c.sejours} séjours` : "Premier séjour"].filter(Boolean).join(", ")}>
        <Button variant="outline" onClick={() => open({ kind: "note", client: c })}>Modifier les notes</Button>
      </PageHeader>
      <Allergy client={c} />
      <Card>
        <CardHeader><CardTitle>À savoir</CardTitle></CardHeader>
        <Details items={[
          ["Préférences", c.prefs.join("\n")],
          ["Occasion", c.occasion],
          ["Notes", c.notes || "Rien de noté"],
          ["A accepté", c.acc.join("\n")],
          ["A refusé", c.refus.join("\n")],
          ["Voyage avec", c.avec],
          ["Langue", c.langue],
          ["E-mail", c.email],
          ["Téléphone", c.tel],
        ]} />
      </Card>
      <Card>
        <CardHeader><CardTitle>Séjours</CardTitle></CardHeader>
        <Rows>
          {own.map((s) => <Row key={s.id} title={<TextLink href={`#sejour-${s.id}`}>{roomOf(s.room).nom}, {range(s.du, s.au)}</TextLink>} detail={`${plural(nights(s), "nuit")}, ${SOURCES[s.src]}${s.annule ? `, ${stayStatus(s).label.toLowerCase()}` : ""}`}><span className="tabular-nums">{eur(bill(s, article).total)}</span></Row>)}
          {past.map((p) => <Row key={p.mois} title={`${p.room}, ${p.mois.toLowerCase()}`} detail={plural(p.nuits, "nuit")}><span className="tabular-nums">{eur(p.total)}</span></Row>)}
        </Rows>
      </Card>
    </>
  );
}
