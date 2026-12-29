import { useEffect, useState } from "react";
import { BedDoubleIcon, CalendarDaysIcon, CreditCardIcon, ChartNoAxesColumnIcon, EllipsisIcon, InboxIcon, MailIcon, SunIcon, TagIcon, UsersIcon, type LucideIcon } from "lucide-react";

import { Toaster } from "@/components/ui/sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { Catalogue } from "@/screens/catalogue";
import { ClientScreen, Clients } from "@/screens/clients";
import { JourneyScreen } from "@/screens/journey";
import { Payments } from "@/screens/payments";
import { Planning } from "@/screens/planning";
import { Requests } from "@/screens/requests";
import { Rooms } from "@/screens/rooms";
import { Stats } from "@/screens/stats";
import { StayScreen } from "@/screens/stay";
import { Today } from "@/screens/today";
import { SheetProvider } from "@/sheets";
import { claims } from "@/payments";
import { bill, StoreProvider, useCaisse } from "@/store";

const TABS: [string, string, LucideIcon][] = [
  ["aujourdhui", "Aujourd'hui", SunIcon],
  ["demandes", "Demandes", InboxIcon],
  ["planning", "Planning", CalendarDaysIcon],
  ["chambres", "Chambres", BedDoubleIcon],
];
const MORE: [string, string, LucideIcon][] = [
  ["paiements", "Paiements", CreditCardIcon],
  ["clients", "Clients", UsersIcon],
  ["parcours", "E-mails", MailIcon],
  ["catalogue", "Catalogue", TagIcon],
  ["statistiques", "Chiffres", ChartNoAxesColumnIcon],
];
const DEMO = "Données fictives";

const readRoute = () => location.hash.slice(1) || "aujourdhui";

function Screen({ route }: { route: string }) {
  const { stay, clients } = useCaisse();
  const [page, id] = route.split("-");
  const s = page === "sejour" && stay(Number(id)), c = page === "client" && clients.find((x) => x.id === id);
  if (s) return <StayScreen stay={s} />;
  if (c) return <ClientScreen client={c} />;
  switch (page) {
    case "demandes": return <Requests />;
    case "sejour": case "planning": return <Planning />;
    case "paiements": return <Payments />;
    case "chambres": return <Rooms />;
    case "client": case "clients": return <Clients />;
    case "parcours": return <JourneyScreen />;
    case "catalogue": return <Catalogue />;
    case "statistiques": return <Stats />;
    default: return <Today />;
  }
}

function Shell() {
  const [route, setRoute] = useState(readRoute);
  const [more, setMore] = useState(false);
  const { requests, allStays, disputes, article } = useCaisse();
  const waiting = requests.filter((r) => r.status === "new").length;
  const count: Record<string, number> = {
    demandes: waiting,
    paiements: allStays.flatMap((s) => claims(s, bill(s, article))).filter((d) => d.state === "late").length + disputes.filter((d) => d.status === "open").length,
  };
  const page = route.split("-")[0];
  const current = page === "sejour" ? "planning" : page === "client" ? "clients" : page;

  useEffect(() => {
    const go = () => { setRoute(readRoute()); setMore(false); scrollTo(0, 0); };
    addEventListener("hashchange", go);
    return () => removeEventListener("hashchange", go);
  }, []);

  const pill = (id: string) => count[id] > 0 && (
    <span aria-label={`${count[id]} à traiter`} className="grid h-5 min-w-5 place-content-center rounded-full bg-side-foreground px-1 text-xs font-semibold text-side tabular-nums">{count[id]}</span>
  );
  const side = ([id, label, Icon]: readonly [string, string, LucideIcon]) => (
    <a key={id} href={`#${id}`} aria-current={current === id ? "page" : undefined}
      className="flex h-12 items-center gap-3 rounded-lg px-3 text-side-muted outline-side-foreground hover:text-side-foreground focus-visible:outline-2 aria-[current]:bg-side-foreground/12 aria-[current]:font-medium aria-[current]:text-side-foreground">
      <Icon aria-hidden className="size-5 shrink-0" /><span className="flex-1">{label}</span>{pill(id)}
    </a>
  );
  const tab = "relative grid h-16 flex-1 place-content-center justify-items-center gap-1 text-xs text-side-muted outline-side-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 sm:text-sm";
  const inMore = MORE.some(([id]) => id === current);

  return (
    <div className="lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-svh flex-col bg-side px-4 py-6 text-side-foreground lg:flex">
        <a href="#aujourdhui" className="mb-8 px-2 outline-side-foreground focus-visible:outline-2"><Logo /></a>
        <nav aria-label="Menu principal">
          {TABS.map(side)}
          <div className="h-6" />
          {MORE.map(side)}
        </nav>
        <p className="mt-auto px-3 text-sm text-side-muted">{DEMO}</p>
      </aside>
      <main className="mx-auto grid w-full grid-cols-[minmax(0,1fr)] max-w-[1240px] content-start gap-4 px-4 pt-6 pb-28 sm:px-6 sm:pt-8 lg:px-10 lg:pb-12">
        <Screen key={route} route={route} />
      </main>
      <nav aria-label="Menu principal" className="fixed inset-x-0 bottom-0 z-40 flex bg-side text-side-foreground pb-[env(safe-area-inset-bottom)] lg:hidden">
        {TABS.map(([id, label, Icon]) => (
          <a key={id} href={`#${id}`} aria-current={current === id ? "page" : undefined} className={cn(tab, current === id && "font-medium text-side-foreground")}>
            <span className="flex items-center gap-1.5"><Icon className="size-5" aria-hidden />{pill(id)}</span>
            {label}
          </a>
        ))}
        <button type="button" onClick={() => setMore(true)} className={cn(tab, inMore && "font-medium text-side-foreground")}><span className="flex items-center justify-center gap-1.5"><EllipsisIcon className="size-5" aria-hidden />{pill("paiements")}</span>Plus</button>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent aria-describedby={undefined}>
          <SheetHeader><SheetTitle>Plus</SheetTitle></SheetHeader>
          <nav aria-label="Autres écrans" className="-mx-3 grid">
            {MORE.map(([id, label, Icon]) => <a key={id} href={`#${id}`} onClick={() => setMore(false)} className="flex h-14 items-center gap-3 rounded-lg px-3 text-base hover:bg-accent focus-visible:outline-2"><Icon aria-hidden className="size-5" /><span className="flex-1">{label}</span>{pill(id)}</a>)}
          </nav>
          <p className="text-sm text-muted-foreground">{DEMO}</p>
        </SheetContent>
      </Sheet>
      <Toaster />
    </div>
  );
}

export function App() {
  return <StoreProvider><SheetProvider><Shell /></SheetProvider></StoreProvider>;
}
