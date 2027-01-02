import { BedDoubleIcon, CalendarIcon, CheckIcon, MailIcon, PhoneIcon, UsersIcon } from "lucide-react";

import { PageHeader } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NOW, ROOMS, type Request } from "@/data";
import { nightsBetween, people, plural, range } from "@/lib/format";
import { useSheet } from "@/sheets";
import { isFree, roomOf, useCaisse } from "@/store";

const fact = "flex items-center gap-2.5 [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-muted-foreground";

function RequestCard({ request: r }: { request: Request }) {
  const { stays, commit, withRequest } = useCaisse();
  const open = useSheet();
  const free = ROOMS.filter((x) => isFree(stays, x.id, r.du, r.au));
  const wanted = r.pref ? roomOf(r.pref) : undefined;
  const ok = wanted ? free.includes(wanted) : free.length > 0;

  return (
    <Card className="grid content-start gap-5">
      <div className="flex items-start justify-between gap-3">
        <div><h2 className="text-xl leading-tight font-semibold">{r.nom}</h2><p className="mt-1 text-muted-foreground">{r.recu}</p></div>
        <div className="-mt-1 -mr-2 flex">
          {r.tel && <Button asChild variant="ghost" size="icon"><a href={`tel:${r.tel.replace(/\s/g, "")}`} aria-label={`Appeler ${r.nom}`}><PhoneIcon className="size-5" /></a></Button>}
          <Button asChild variant="ghost" size="icon"><a href={`mailto:${r.email}`} aria-label={`Écrire à ${r.nom}`}><MailIcon className="size-5" /></a></Button>
        </div>
      </div>
      <p className="text-lg leading-snug">{r.msg}</p>
      <ul className="grid gap-2">
        <li className={fact}><CalendarIcon aria-hidden /><span className="first-letter:uppercase">{range(r.du, r.au)}, {plural(nightsBetween(r.du, r.au), "nuit")}</span></li>
        <li className={fact}><UsersIcon aria-hidden />{people(r.ad, r.enf)}{r.ages ? ` (${r.ages})` : ""}</li>
        <li className={fact}><BedDoubleIcon aria-hidden />{wanted ? `${wanted.nom}, ${wanted.type}` : plural(free.length, "logement libre", "logements libres")}{wanted && r.status === "new" && <Badge variant={ok ? "success" : "warning"}>{ok ? "Libre" : "Déjà prise"}</Badge>}</li>
      </ul>
      {r.status === "new" ? (
        <div className="flex flex-wrap gap-2">
          <Button disabled={!free.length} onClick={() => open({ kind: "booking", request: r })}>Proposer un séjour</Button>
          <Button variant="outline" onClick={() => commit("Autres dates proposées", withRequest(r.id, `Autres dates proposées à ${NOW}`))}>Autres dates</Button>
          <Button variant="ghost" onClick={() => commit("Demande déclinée", withRequest(r.id, `Déclinée à ${NOW}`))}>Décliner</Button>
        </div>
      ) : <p className={fact}><CheckIcon aria-hidden />{r.answer}</p>}
    </Card>
  );
}

export function Requests() {
  const { requests } = useCaisse();
  return (
    <>
      <PageHeader title="Demandes" />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {[...requests].sort((a, b) => Number(a.status === "answered") - Number(b.status === "answered")).map((r) => <RequestCard key={r.id} request={r} />)}
      </div>
    </>
  );
}
