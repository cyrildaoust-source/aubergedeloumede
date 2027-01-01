import { DueActions, dueDetail } from "@/components/due-actions";
import { Row, Rows } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { TODAY, type Stay } from "@/data";
import { eur } from "@/lib/format";
import { isDirect, proofs, schedule } from "@/payments";
import { useSheet } from "@/sheets";
import { bill, isGone, useCaisse } from "@/store";

export function PaymentPlan({ stay }: { stay: Stay }) {
  const { article } = useCaisse();
  const open = useSheet();
  const b = bill(stay, article), plan = schedule(stay, b);
  // La note porte déjà le bouton quand il reste cette seule somme à encaisser sur place.
  const onBill = (left: number) => stay.du <= TODAY && left === b.due;
  return (
    <Card>
      <CardHeader><CardTitle>Paiements</CardTitle></CardHeader>
      <Rows>
        {plan.map((d) => (
          <Row key={d.kind} title={`${d.label}, ${eur(d.amount)}`} detail={dueDetail(stay, d)} muted={d.state === "paid"}>
            {d.state === "paid" ? "Payé" : isGone(stay) || onBill(d.left) ? null : <DueActions stay={stay} due={d} />}
          </Row>
        ))}
        {stay.annule && stay.annule.verse > 0 && <Row title={`Indemnité à verser, ${eur(stay.annule.verse)}`} detail="Annulé par l'Auberge" />}
      </Rows>
      {!stay.reelle && !isGone(stay) && isDirect(stay) && <Button variant="ghost" className="mt-3 -ml-5" onClick={() => open({ kind: "cancel", stay })}>Annuler le séjour</Button>}
    </Card>
  );
}

export function Proofs({ stay }: { stay: Stay }) {
  const { commit, withStay } = useCaisse();
  const open = useSheet();
  if (!isDirect(stay)) return null;
  const list = proofs(stay).filter((p) => !stay.annule || p.key === "conditions" || p.key === "banque");
  const act = {
    piece: stay.reelle && !isGone(stay) && <Button variant="outline" onClick={() => commit("Pièce d'identité vérifiée", withStay(stay.id, { piece: TODAY }))}>Vérifiée</Button>,
    signature: stay.au === TODAY && <Button variant="outline" onClick={() => commit("Note signée", withStay(stay.id, { signe: TODAY }))}>Signée</Button>,
    conditions: null, banque: null,
  };
  return (
    <Card>
      <CardHeader className="items-center"><CardTitle>Preuves en cas de litige</CardTitle><Button variant="outline" onClick={() => open({ kind: "case", stay })}>Voir le dossier</Button></CardHeader>
      <Rows>
        {list.map((p) => <Row key={p.key} title={p.label} muted={Boolean(p.value)}>{p.value ?? (act[p.key] || <span className="text-sm text-muted-foreground">Pas encore</span>)}</Row>)}
      </Rows>
    </Card>
  );
}
