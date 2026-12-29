import { Details, PageHeader } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NOW, ROOMS, type Request } from "@/data";
import { nightsBetween, people, plural, range } from "@/lib/format";
import { useSheet } from "@/sheets";
import { isFree, roomOf, useCaisse } from "@/store";

function RequestCard({ request: r }: { request: Request }) {
  const { stays, commit, withRequest } = useCaisse();
  const open = useSheet();
  const free = ROOMS.filter((x) => isFree(stays, x.id, r.du, r.au));
  const wanted = r.pref && roomOf(r.pref);
  const wantedFree = wanted && free.includes(wanted);

  return (
    <Card>
      <CardHeader><CardTitle>{r.nom}</CardTitle><CardDescription>{r.recu}</CardDescription></CardHeader>
      <Details items={[
        ["Dates", `${range(r.du, r.au)}, ${plural(nightsBetween(r.du, r.au), "nuit")}`],
        ["Personnes", people(r.ad, r.enf) + (r.ages ? ` (${r.ages})` : "")],
        ["Logement", wanted ? wanted.nom : "Sans préférence"],
        ["Langue", r.langue],
        ["Contact", <>{r.email}{r.tel && <><br />{r.tel}</>}</>],
        ["Message", r.msg],
      ]} />
      {r.status === "new" ? (
        <>
          <p className={`mt-4 ${free.length && (!wanted || wantedFree) ? "text-success" : "text-warning"}`}>
            {wanted && (wantedFree ? `${wanted.nom} est libre ces dates. ` : `${wanted.nom} est déjà prise ces dates. `)}
            {plural(free.length, "logement libre", "logements libres")} sur {ROOMS.length}.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button disabled={!free.length} onClick={() => open({ kind: "booking", request: r })}>Proposer un séjour</Button>
            <Button variant="outline" onClick={() => commit("Autres dates proposées", withRequest(r.id, `Autres dates proposées à ${NOW}.`))}>Autres dates</Button>
            <Button variant="ghost" onClick={() => commit("Demande déclinée", withRequest(r.id, `Déclinée à ${NOW}.`))}>Décliner</Button>
          </div>
        </>
      ) : <p className="mt-4 text-muted-foreground">{r.answer}</p>}
    </Card>
  );
}

export function Requests() {
  const { requests } = useCaisse();
  const waiting = requests.filter((r) => r.status === "new"), answered = requests.filter((r) => r.status === "answered");
  return (
    <>
      <PageHeader title="Demandes" description="Envoyées depuis le formulaire du site." />
      {waiting.length ? <div className="grid items-start gap-5 xl:grid-cols-2">{waiting.map((r) => <RequestCard key={r.id} request={r} />)}</div> : <p>Toutes les demandes ont une réponse.</p>}
      {answered.length > 0 && (
        <>
          <h2 className="mt-3 text-base font-semibold">Déjà traitées</h2>
          <div className="grid items-start gap-5 xl:grid-cols-2">{answered.map((r) => <RequestCard key={r.id} request={r} />)}</div>
        </>
      )}
    </>
  );
}
