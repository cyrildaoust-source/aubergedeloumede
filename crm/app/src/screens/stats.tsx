import { PageHeader } from "@/components/page";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CATEGORIES, REVENUE, ROOMS, SOURCES, type Category, type Source, type Stay } from "@/data";
import { addDays, eur, nightsBetween, range } from "@/lib/format";
import { bill, useCaisse } from "@/store";

const FROM = "2026-07-12", TO = "2026-07-26";
const DAYS = nightsBetween(FROM, TO);
const nightsIn = (s: Stay) => Math.max(0, nightsBetween(s.du > FROM ? s.du : FROM, s.au < TO ? s.au : TO));
const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}\u00a0%`;

function StatTable({ title, head, rows }: { title: string; head: string[]; rows: string[][] }) {
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <Table>
        <TableHeader><tr className="border-b">{head.map((h, i) => <TableHead key={h} className={i ? "text-right" : ""}>{h}</TableHead>)}</tr></TableHeader>
        <TableBody>{rows.map((r) => <TableRow key={r[0]}>{r.map((c, i) => <TableCell key={i} className={i ? "text-right whitespace-nowrap" : ""}>{c}</TableCell>)}</TableRow>)}</TableBody>
      </Table>
    </Card>
  );
}

export function Stats() {
  const { stays, article, catalogue } = useCaisse();
  const inRange = stays.filter((s) => nightsIn(s) > 0);
  const priceOf = (s: Stay) => ROOMS.find((r) => r.id === s.room)!.prix;
  const sold = inRange.reduce((n, s) => n + nightsIn(s), 0);
  const revenue = inRange.reduce((n, s) => n + nightsIn(s) * priceOf(s), 0);
  const extras = inRange.reduce((n, s) => n + bill(s, article).extras, 0);
  const lines = inRange.flatMap((s) => s.lignes);

  const summary = [
    ["Occupation", pct(sold, ROOMS.length * DAYS)],
    ["Prix moyen par nuit", eur(Math.round(revenue / sold))],
    ["Revenu des nuits", eur(revenue)],
    ["Revenu des extras", eur(extras)],
  ];

  return (
    <>
      <PageHeader title="Statistiques" description={`${range(FROM, addDays(TO, -1)).replace(/^d/, "D")}, calculées sur le planning et les notes.`} />
      <dl className="grid grid-cols-2 gap-x-5 gap-y-4 border-y py-4 lg:grid-cols-4">
        {summary.map(([k, v]) => <div key={k}><dt className="text-sm text-muted-foreground">{k}</dt><dd className="text-xl font-semibold tabular-nums">{v}</dd></div>)}
      </dl>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <StatTable title="Par logement" head={["Logement", "Occupation", "Revenu"]} rows={ROOMS.map((r) => {
          const n = inRange.filter((s) => s.room === r.id).reduce((a, s) => a + nightsIn(s), 0);
          return [r.nom, pct(n, DAYS), eur(n * r.prix)];
        })} />
        <div className="grid gap-5">
          <StatTable title="Par origine" head={["Origine", "Séjours", "Part"]} rows={(Object.keys(SOURCES) as Source[]).map((k) => {
            const n = inRange.filter((s) => s.src === k).length;
            return [SOURCES[k], String(n), pct(n, inRange.length)];
          })} />
          <StatTable title="Extras vendus" head={["Catégorie", "Quantité", "Montant"]} rows={(Object.keys(CATEGORIES) as Category[]).map((k) => {
            const own = lines.filter((l) => catalogue[k].some((a) => a.id === l.id));
            return [CATEGORIES[k], String(own.reduce((n, l) => n + l.q, 0)), eur(own.reduce((n, l) => n + l.q * article(l.id).prix, 0))];
          })} />
        </div>
      </div>
      <StatTable title="Mois terminés" head={["Mois", "Nuits", "Extras", "Total"]} rows={REVENUE.map(([m, a, b]) => [m, eur(a), eur(b), eur(a + b)])} />
    </>
  );
}
