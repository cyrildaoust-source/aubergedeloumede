import { useState } from "react";

import { DueActions, dueDetail } from "@/components/due-actions";
import { Details, PageHeader, Row, Rows, TextLink } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Dispute } from "@/data";
import { dayMonth, eur } from "@/lib/format";
import { canAnswer, claims, proofs, depositText, REASONS, refundText } from "@/payments";
import { useSheet } from "@/sheets";
import { bill, roomOf, useCaisse } from "@/store";

const STATUS: Record<Dispute["status"], string> = { open: "À répondre", sent: "Réponse envoyée", won: "Gagné", lost: "Perdu", refunded: "Remboursé" };

function DisputeCard({ dispute: d }: { dispute: Dispute }) {
  const { stay, client, commit, withDispute } = useCaisse();
  const open = useSheet();
  const s = stay(d.stay)!, list = proofs(s, d), missing = list.filter((p) => !p.value);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Litige : <TextLink href={`#sejour-${s.id}`}>{client(s.cl).nom}</TextLink></CardTitle>
        <Badge variant={d.status === "open" ? "destructive" : d.status === "won" ? "success" : "outline"}>{STATUS[d.status]}</Badge>
      </CardHeader>
      <Details items={[
        ["Montant", `${eur(d.amount)}, carte ${d.reseau}`],
        ["Motif", REASONS[d.motif]],
        ["Répondre", d.status === "open" && (canAnswer(d) ? `Avant le ${dayMonth(d.limite)}` : "Impossible sur le réseau Cartes Bancaires")],
        ["Preuves", `${list.length - missing.length} sur ${list.length}${missing.length ? `. Manque : ${missing.map((p) => p.label.toLowerCase()).join(", ")}` : ""}`],
      ]} />
      <div className="mt-4 flex flex-wrap gap-2">
        {(d.status === "open" || d.status === "sent") && <Button variant={d.status === "open" ? "default" : "outline"} onClick={() => open({ kind: "case", stay: s, dispute: d })}>Voir le dossier</Button>}
        {d.status === "open" && (
          <>
            {canAnswer(d) && <Button variant="outline" onClick={() => commit("Réponse au litige notée", withDispute(d.id, "sent"))}>Réponse envoyée</Button>}
            <Button variant="ghost" onClick={() => commit("Litige accepté", withDispute(d.id, "refunded"))}>Accepter le litige</Button>
          </>
        )}
        {d.status === "sent" && (
          <>
            <Button variant="outline" onClick={() => commit("Litige gagné", withDispute(d.id, "won"))}>Gagné</Button>
            <Button variant="ghost" onClick={() => commit("Litige perdu", withDispute(d.id, "lost"))}>Perdu</Button>
          </>
        )}
      </div>
    </Card>
  );
}

type View = "late" | "next" | "online";
const VIEWS: Record<View, string> = { late: "En retard", next: "À venir", online: "Plateformes" };

export function Payments() {
  const { allStays, disputes, seasons, client, article } = useCaisse();
  const open = useSheet();
  const [view, setView] = useState<View>("late");
  const all = allStays.flatMap((s) => claims(s, bill(s, article)).map((d) => ({ s, d }))).sort((a, b) => a.d.date.localeCompare(b.d.date));
  const lists: Record<View, typeof all> = {
    late: all.filter(({ d }) => d.state === "late"),
    next: all.filter(({ d }) => d.state !== "late" && d.kind !== "plateforme"),
    online: all.filter(({ d }) => d.kind === "plateforme"),
  };
  const sum = (list: typeof all) => eur(list.reduce((n, { d }) => n + d.left, 0));
  const contested = disputes.filter((d) => d.status === "open" || d.status === "sent").reduce((n, d) => n + d.amount, 0);
  const summary = [["En retard", sum(lists.late)], ["À venir", sum(lists.next)], ["Plateformes", sum(lists.online)], ["En litige", eur(contested)]];

  return (
    <>
      <PageHeader title="Paiements" />
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map(([k, v]) => <div key={k} className="flex flex-col-reverse gap-1 rounded-xl bg-card p-5"><dt className="text-muted-foreground">{k}</dt><dd className="text-2xl leading-none sm:text-3xl font-semibold tabular-nums">{v}</dd></div>)}
      </dl>
      {disputes.map((d) => <DisputeCard key={d.id} dispute={d} />)}
      <Card>
        <CardHeader className="flex-wrap items-center">
          <CardTitle>À encaisser</CardTitle>
          <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as View)} aria-label="Paiements affichés">
            {(Object.keys(VIEWS) as View[]).map((k) => <ToggleGroupItem key={k} value={k}>{VIEWS[k]}</ToggleGroupItem>)}
          </ToggleGroup>
        </CardHeader>
        {lists[view].length ? (
          <Rows>
            {lists[view].map(({ s, d }) => (
              <Row key={`${s.id}${d.kind}`} title={<TextLink href={`#sejour-${s.id}`}>{client(s.cl).nom}</TextLink>}
                detail={<>{d.label}, {roomOf(s.room).nom}, arrivée le {dayMonth(s.du)}<br />{dueDetail(s, { ...d, amount: d.left })}</>}>
                <span className="flex items-center gap-4 max-sm:flex-col max-sm:items-end max-sm:gap-2"><span className="font-semibold tabular-nums">{eur(d.left)}</span><DueActions stay={s} due={d} /></span>
              </Row>
            ))}
          </Rows>
        ) : <p className="text-muted-foreground">Rien pour l'instant.</p>}
      </Card>
      <Card>
        <CardHeader className="flex-wrap items-center"><CardTitle>Conditions en réservation directe</CardTitle><Button variant="outline" onClick={() => open({ kind: "season" })}>Ajouter une saison</Button></CardHeader>
        <Rows>
          {seasons.map((x) => (
            <Row key={x.id} title={x.nom} detail={<>{depositText(x.termes)}<br />{refundText(x.termes)}</>}>
              <Button variant="outline" aria-label={`Modifier : ${x.nom}`} onClick={() => open({ kind: "season", season: x })}>Modifier</Button>
            </Row>
          ))}
        </Rows>
      </Card>
    </>
  );
}
