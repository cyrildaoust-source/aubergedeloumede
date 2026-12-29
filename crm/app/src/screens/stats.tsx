import { PageHeader } from "@/components/page";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORIES, REVENUE, ROOMS, SOURCES, type Category, type Source, type Stay } from "@/data";
import { addDays, eur, nightsBetween, range } from "@/lib/format";
import { bill, useCaisse } from "@/store";

const FROM = "2026-07-12", TO = "2026-07-26";
const DAYS = nightsBetween(FROM, TO);
const nightsIn = (s: Stay) => Math.max(0, nightsBetween(s.du > FROM ? s.du : FROM, s.au < TO ? s.au : TO));
const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}\u00a0%`;

/** Des barres sur une même échelle, avec la valeur au bout. */
function Bars({ title, rows }: { title: string; rows: { label: string; value: number; text: string; more?: string }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <ul className="grid gap-1">
        {rows.map((r) => (
          <li key={r.label} title={r.more} className="-mx-2 grid min-h-11 grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 rounded-lg px-2 hover:bg-muted">
            <span className="truncate">{r.label}</span>
            <span className="flex items-center gap-2.5"><i aria-hidden className="h-4 rounded-r-sm bg-primary" style={{ width: `${(r.value / max) * 78}%` }} /><span className="font-medium tabular-nums">{r.text}</span></span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Months() {
  const max = Math.max(...REVENUE.map(([, a, b]) => a + b));
  return (
    <Card>
      <CardHeader className="flex-wrap items-center">
        <CardTitle>Par mois</CardTitle>
        <ul className="flex gap-4 text-sm"><li className="flex items-center gap-1.5"><i aria-hidden className="size-3 rounded-sm bg-primary" />Nuits</li><li className="flex items-center gap-1.5"><i aria-hidden className="size-3 rounded-sm bg-primary/45" />Extras</li></ul>
      </CardHeader>
      <div className="grid h-64 grid-cols-3 items-end border-b">
        {REVENUE.map(([m, a, b]) => (
          <div key={m} title={`${m} : nuits ${eur(a)}, extras ${eur(b)}`} className="grid h-full content-end justify-items-center gap-0.5 rounded-t-lg hover:bg-muted">
            <span className="mb-1 font-medium tabular-nums">{eur(a + b)}</span>
            <i aria-hidden className="w-6 rounded-t-sm bg-primary/45" style={{ height: (b / max) * 210 }} />
            <i aria-hidden className="w-6 bg-primary" style={{ height: (a / max) * 210 }} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 pt-2 text-center text-muted-foreground">{REVENUE.map(([m]) => <span key={m}>{m}</span>)}</div>
      <table className="sr-only"><caption>Revenu par mois</caption><tbody>{REVENUE.map(([m, a, b]) => <tr key={m}><th scope="row">{m}</th><td>Nuits {eur(a)}</td><td>Extras {eur(b)}</td></tr>)}</tbody></table>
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
    ["Prix par nuit", eur(Math.round(revenue / sold))],
    ["Nuits", eur(revenue)],
    ["Extras", eur(extras)],
  ];

  return (
    <>
      <PageHeader title="Chiffres"><span className="text-muted-foreground first-letter:uppercase">{range(FROM, addDays(TO, -1))}</span></PageHeader>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map(([k, v]) => <div key={k} className="flex flex-col-reverse gap-1 rounded-xl bg-card p-5"><dt className="text-muted-foreground">{k}</dt><dd className="text-3xl font-semibold">{v}</dd></div>)}
      </dl>
      <div className="grid gap-4 xl:grid-cols-2">
        <Bars title="Occupation" rows={ROOMS.map((r) => {
          const n = inRange.filter((s) => s.room === r.id).reduce((a, s) => a + nightsIn(s), 0);
          return { label: r.nom, value: n / DAYS, text: pct(n, DAYS), more: `${n} nuits, ${eur(n * r.prix)}` };
        })} />
        <Months />
        <Bars title="Réservations" rows={(Object.keys(SOURCES) as Source[]).map((k) => {
          const n = inRange.filter((s) => s.src === k).length;
          return { label: SOURCES[k], value: n, text: String(n), more: pct(n, inRange.length) };
        })} />
        <Bars title="Extras" rows={(Object.keys(CATEGORIES) as Category[]).map((k) => {
          const own = lines.filter((l) => catalogue[k].some((a) => a.id === l.id)), sum = own.reduce((n, l) => n + l.q * article(l.id).prix, 0);
          return { label: CATEGORIES[k], value: sum, text: eur(sum), more: `${own.reduce((n, l) => n + l.q, 0)} vendus` };
        })} />
      </div>
    </>
  );
}
