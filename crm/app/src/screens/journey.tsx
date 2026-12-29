import { PageHeader } from "@/components/page";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { STEPS, TODAY, type Stay } from "@/data";
import { dayMonth, nightsBetween, range } from "@/lib/format";
import { isGone, roomOf, useCaisse } from "@/store";

const STAGES: [string, (s: Stay) => boolean][] = [
  ["Réservé", (s) => nightsBetween(TODAY, s.du) > 7],
  ["Arrive dans la semaine", (s) => s.du >= TODAY && !s.reelle && nightsBetween(TODAY, s.du) <= 7],
  ["En séjour", (s) => !isGone(s) && (s.du < TODAY || Boolean(s.reelle))],
  ["Reparti", isGone],
];

export function JourneyScreen() {
  const { stays, client, done } = useCaisse();
  const next = (s: Stay) => STEPS.find((x) => x.date(s) >= TODAY && !done[`${s.id}:${x.id}`]);
  return (
    <>
      <PageHeader title="Parcours client" description="Les e-mails partent seuls. L'accueil, la carte et la demande d'avis se font en personne." />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {STAGES.map(([label, match]) => {
          const list = stays.filter(match).sort((a, b) => a.du.localeCompare(b.du));
          return (
            <section key={label}>
              <CardHeader><CardTitle>{label}</CardTitle><CardDescription>{list.length}</CardDescription></CardHeader>
              <ul className="divide-y border-y">
                {list.map((s) => {
                  const step = next(s);
                  return (
                    <li key={s.id}>
                      <a href={`#sejour-${s.id}`} className="block py-3 hover:bg-muted focus-visible:outline-2">
                        <span className="block font-medium">{client(s.cl).nom}</span>
                        <span className="block text-sm text-muted-foreground">{roomOf(s.room).nom}, {range(s.du, s.au)}</span>
                        {step && <span className="block text-sm">{step.date(s) === TODAY ? "Aujourd'hui" : `Le ${dayMonth(step.date(s))}`} : {step.label}</span>}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <Card>
        <CardHeader><CardTitle>Les étapes</CardTitle></CardHeader>
        <Table>
          <TableHeader><tr className="border-b"><TableHead>Quand</TableHead><TableHead>Étape</TableHead><TableHead>Comment</TableHead></tr></TableHeader>
          <TableBody>
            {STEPS.map((s) => (
              <TableRow key={s.id}>
                <TableCell>{s.when}</TableCell>
                <TableCell>{s.label}<span className="block text-sm text-muted-foreground">{s.detail}</span></TableCell>
                <TableCell>{s.auto ? "E-mail automatique" : "En personne"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
