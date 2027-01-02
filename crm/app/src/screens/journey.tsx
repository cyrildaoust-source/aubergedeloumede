import { PageHeader } from "@/components/page";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { STEPS, TODAY, type Stay } from "@/data";
import { dayMonth, nightsBetween } from "@/lib/format";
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
      <PageHeader title="E-mails" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STAGES.map(([label, match]) => {
          const list = stays.filter(match).sort((a, b) => a.du.localeCompare(b.du));
          return (
            <Card key={label} className="self-start">
              <CardHeader><CardTitle>{label}</CardTitle><CardDescription>{list.length}</CardDescription></CardHeader>
              <ul className="-mx-3">
                {list.map((s) => {
                  const step = next(s);
                  return (
                    <li key={s.id}>
                      <a href={`#sejour-${s.id}`} className="block rounded-lg px-3 py-3 hover:bg-muted focus-visible:outline-2">
                        <span className="block font-medium">{client(s.cl).nom}</span>
                        <span className="block text-muted-foreground">{step ? `${step.label}, ${step.date(s) === TODAY ? "aujourd'hui" : dayMonth(step.date(s))}` : roomOf(s.room).nom}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>
      <Card>
        <CardHeader><CardTitle>Les étapes</CardTitle></CardHeader>
        <Table>
          <TableHeader><tr className="border-b"><TableHead>Étape</TableHead><TableHead>Quand</TableHead><TableHead>Comment</TableHead></tr></TableHeader>
          <TableBody>
            {STEPS.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.label}</TableCell>
                <TableCell>{s.when}</TableCell>
                <TableCell>{s.auto ? "E-mail" : "En personne"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
