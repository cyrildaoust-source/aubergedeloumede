import { createContext, use, useState, type FormEvent, type ReactNode } from "react";
import { MinusIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";

import { Allergy } from "@/components/allergy";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { seasonOf, CATEGORIES, CITY_TAX, NOW, ROOMS, TODAY, type Category, type Client, type Dispute, type Request, type Season, type Stay, type Terms } from "@/data";
import { cancellation, cashLimit, cashPaid, caseFile, depositOf, singlePayment, depositText, refundText, type CancelBy } from "@/payments";
import { addDays, dayMonth, eur, nightsBetween, plural, range } from "@/lib/format";
import { bill, isFree, isGone, nights, roomOf, useCaisse } from "@/store";

type Open =
  | { kind: "booking"; room?: string; du?: string; request?: Request }
  | { kind: "add"; stay: Stay; category: Category }
  | { kind: "pay"; stay: Stay; amount?: number }
  | { kind: "cancel"; stay: Stay }
  | { kind: "season"; season?: Season }
  | { kind: "case"; stay: Stay; dispute?: Dispute }
  | { kind: "times"; stay: Stay }
  | { kind: "note"; client: Client }
  | { kind: "article"; category: Category };

const SheetContext = createContext<(sheet: Open) => void>(() => {});
export const useSheet = () => use(SheetContext);

export function SheetProvider({ children }: { children: ReactNode }) {
  const [sheet, setSheet] = useState<Open>();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <SheetContext value={(s) => { toast.dismiss(); setSheet(s); setOpen(true); }}>
      {children}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent aria-describedby={undefined}>
          {sheet?.kind === "booking" && <Booking {...sheet} close={close} />}
          {sheet?.kind === "add" && <AddToBill {...sheet} close={close} />}
          {sheet?.kind === "pay" && <Pay {...sheet} close={close} />}
          {sheet?.kind === "cancel" && <Cancel {...sheet} close={close} />}
          {sheet?.kind === "season" && <SeasonForm {...sheet} close={close} />}
          {sheet?.kind === "case" && <CaseFile {...sheet} />}
          {sheet?.kind === "times" && <Times {...sheet} close={close} />}
          {sheet?.kind === "note" && <Note {...sheet} close={close} />}
          {sheet?.kind === "article" && <NewArticle {...sheet} close={close} />}
        </SheetContent>
      </Sheet>
    </SheetContext>
  );
}

type Close = { close: () => void };

function Stepper({ label, value, min, onChange }: { label: string; value: number; min: number; onChange: (n: number) => void }) {
  return (
    <Field>
      <span className="text-sm font-medium">{label}</span>
      <div className="flex w-fit items-center rounded-md border border-input">
        <Button variant="ghost" size="icon" aria-label={`${label} : un de moins`} disabled={value <= min} onClick={() => onChange(value - 1)}><MinusIcon /></Button>
        <output className="w-8 text-center tabular-nums">{value}</output>
        <Button variant="ghost" size="icon" aria-label={`${label} : un de plus`} disabled={value >= 6} onClick={() => onChange(value + 1)}><PlusIcon /></Button>
      </div>
    </Field>
  );
}

const Sum = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <div className={`flex justify-between gap-4 ${strong ? "font-semibold" : "text-muted-foreground"}`}><dt>{label}</dt><dd className="tabular-nums">{value}</dd></div>
);

function Booking({ room, du: day, request, close }: { room?: string; du?: string; request?: Request } & Close) {
  const { stays, allStays, seasons, clients, client, commit, withRequest, article } = useCaisse();
  const firstDay = request?.du ?? day ?? TODAY;
  const lastDay = request?.au ?? addDays(firstDay, 2);
  const [nom, setNom] = useState(request?.nom ?? "");
  const [email, setEmail] = useState(request?.email ?? "");
  const [tel, setTel] = useState(request?.tel ?? "");
  const [du, setDu] = useState(firstDay);
  const [au, setAu] = useState(lastDay);
  const [roomId, setRoomId] = useState(() => {
    const free = ROOMS.filter((r) => isFree(stays, r.id, firstDay, lastDay));
    return room ?? (free.find((r) => r.id === request?.pref) ?? free[0] ?? ROOMS[0]).id;
  });
  const [ad, setAd] = useState(request?.ad ?? 2);
  const [enf, setEnf] = useState(request?.enf ?? 0);
  const [src, setSrc] = useState<"tel" | "site">(request ? "site" : "tel");
  const [pdj, setPdj] = useState(false);
  const [deposit, setDeposit] = useState(true);
  const [custom, setCustom] = useState<Terms>();
  const [missing, setMissing] = useState(false);

  const n = nightsBetween(du, au);
  const clash = n > 0 && stays.find((s) => s.room === roomId && s.du < au && s.au > du);
  const r = roomOf(roomId);
  const breakfast = article("pdj").prix;
  const rooms = Math.max(0, n) * r.prix, tax = ad * Math.max(0, n) * CITY_TAX, breakfasts = pdj ? (ad + enf) * Math.max(0, n) * breakfast : 0;
  const total = rooms + tax + breakfasts;
  const season = seasonOf(seasons, du), termes = custom ?? season.termes;
  const single = singlePayment(TODAY, du, termes), first = single ? rooms + tax : depositOf(rooms, termes);

  function submit(e: FormEvent) {
    e.preventDefault();
    const name = nom.trim();
    setMissing(!name);
    if (!name) return document.getElementById("nom")?.focus();
    const known = clients.find((c) => c.nom.toLowerCase() === name.toLowerCase());
    const id = Math.max(...allStays.map((s) => s.id)) + 1;
    const guest: Client = known ?? { id: `n${id}`, nom: name, email, tel, langue: request?.langue, notes: request?.msg, sejours: 1, total: 0, prefs: [], refus: [], acc: [] };
    commit(request ? `Séjour proposé à ${name}` : "Réservation créée", {
      allStays: [...allStays, {
        id, cl: guest.id, room: roomId, du, au, src, ref: `OUM-2026-${String(100 + id).padStart(4, "0")}`, ad, enf, pdj, pay: [], cree: TODAY, termes,
        liens: deposit ? { [single ? "nuits" : "acompte"]: { envoye: TODAY } } : {},
        lignes: pdj ? Array.from({ length: n }, (_, i) => ({ id: "pdj", q: ad + enf, d: addDays(du, i + 1).slice(5).split("-").reverse().join("/") })) : [],
      }],
      clients: known ? clients : [...clients, guest],
      ...(request && withRequest(request.id, `${r.nom} proposée à ${NOW}. En attente de sa réponse.`)),
    });
    close();
    location.hash = `sejour-${id}`;
  }

  return (
    <>
      <SheetHeader><SheetTitle>{request ? "Proposer un séjour" : "Nouvelle réservation"}</SheetTitle></SheetHeader>
      <form className="grid grid-cols-2 gap-4" onSubmit={submit} noValidate>
        <Field className="col-span-2">
          <FieldLabel htmlFor="nom">Nom du client</FieldLabel>
          <Input id="nom" value={nom} onChange={(e) => setNom(e.target.value)} aria-invalid={missing} autoComplete="off" />
          <FieldError>{missing && "Indiquez le nom du client."}</FieldError>
        </Field>
        <Field><FieldLabel htmlFor="email">E-mail</FieldLabel><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" /></Field>
        <Field><FieldLabel htmlFor="tel">Téléphone</FieldLabel><Input id="tel" type="tel" value={tel} onChange={(e) => setTel(e.target.value)} autoComplete="off" /></Field>
        <Field><FieldLabel htmlFor="du">Arrivée</FieldLabel><Input id="du" type="date" value={du} onChange={(e) => setDu(e.target.value)} /></Field>
        <Field><FieldLabel htmlFor="au">Départ</FieldLabel><Input id="au" type="date" min={du} value={au} onChange={(e) => setAu(e.target.value)} /></Field>
        <Field className="col-span-2">
          <FieldLabel htmlFor="room">Logement</FieldLabel>
          <NativeSelect id="room" value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            {ROOMS.map((x) => <option key={x.id} value={x.id}>{x.nom}, {x.type}, {eur(x.prix)} la nuit{n > 0 && !isFree(stays, x.id, du, au) ? " (occupé)" : ""}</option>)}
          </NativeSelect>
          <p role="status" className={`text-sm ${n > 0 && !clash ? "text-success" : "text-destructive"}`}>
            {n <= 0 ? "Le départ doit être après l'arrivée." : clash ? `Déjà réservé par ${client(clash.cl).nom} ${range(clash.du, clash.au)}.` : `Libre ces ${plural(n, "nuit")}.`}
          </p>
        </Field>
        <Stepper label="Adultes" value={ad} min={1} onChange={setAd} />
        <Stepper label="Enfants" value={enf} min={0} onChange={setEnf} />
        <Field className="col-span-2">
          <FieldLabel htmlFor="src">Reçue par</FieldLabel>
          <NativeSelect id="src" value={src} onChange={(e) => setSrc(e.target.value as "tel" | "site")}>
            <option value="tel">Téléphone</option>
            <option value="site">Site ou e-mail</option>
          </NativeSelect>
        </Field>
        <label className="col-span-2 flex min-h-11 items-center gap-3"><Checkbox checked={pdj} onCheckedChange={(v) => setPdj(v === true)} />Petit-déjeuner, {eur(breakfast)} par personne et par jour</label>
        <Field className="col-span-2">
          <FieldLabel htmlFor="conditions">Conditions</FieldLabel>
          <NativeSelect id="conditions" value={custom ? "autre" : "saison"} onChange={(e) => setCustom(e.target.value === "autre" ? season.termes : undefined)}>
            <option value="saison">{season.nom}</option>
            <option value="autre">Pour ce séjour seulement</option>
          </NativeSelect>
          {!custom && <p className="text-sm text-muted-foreground">{depositText(termes)}. {refundText(termes)}.</p>}
        </Field>
        {custom && <TermsFields value={custom} onChange={setCustom} />}
        <label className="col-span-2 flex min-h-11 items-center gap-3"><Checkbox checked={deposit} onCheckedChange={(v) => setDeposit(v === true)} />{single ? "Envoyer le lien de paiement des nuits" : `Envoyer le lien d'acompte, ${termes.acompte} % des nuits`}</label>
        <dl className="col-span-2 grid gap-1 border-t pt-4">
          <Sum label={`${r.nom}, ${plural(Math.max(0, n), "nuit")}`} value={eur(rooms)} />
          <Sum label="Taxe de séjour" value={eur(tax)} />
          {pdj && <Sum label="Petit-déjeuner" value={eur(breakfasts)} />}
          <Sum label="Total" value={eur(total)} strong />
          {deposit && <Sum label={single ? "À payer maintenant" : "Acompte à payer maintenant"} value={eur(first)} />}
          {!single && <Sum label={`Solde des nuits, le ${dayMonth(addDays(du, -termes.solde))}`} value={eur(rooms + tax - depositOf(rooms, termes))} />}
        </dl>
        <Button type="submit" className="col-span-2" disabled={n <= 0 || Boolean(clash)}>{request ? "Proposer ce séjour" : "Créer la réservation"}</Button>
      </form>
    </>
  );
}

function AddToBill({ stay, category, close }: { stay: Stay; category: Category } & Close) {
  const { catalogue, client, commit, withLine } = useCaisse();
  const guest = client(stay.cl);
  const [q, setQ] = useState(category === "pdj" ? stay.ad : 1);
  return (
    <>
      <SheetHeader>
        <SheetTitle>{CATEGORIES[category]}</SheetTitle>
        <SheetDescription>{guest.nom}, {roomOf(stay.room).nom}</SheetDescription>
      </SheetHeader>
      {category === "pdj" && <Allergy client={guest} />}
      <div className="flex items-center justify-between gap-4">
        <span id="qty">Quantité</span>
        <ToggleGroup type="single" value={String(q)} onValueChange={(v) => v && setQ(+v)} aria-labelledby="qty">
          {[1, 2, 3, 4].map((n) => <ToggleGroupItem key={n} value={String(n)}>{n}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>
      <div className="grid gap-2">
        {catalogue[category].map((a) => {
          const days = a.parJour ? Math.max(1, nights(stay)) : 1;
          return (
            <Button key={a.id} variant="outline" className="h-auto min-h-12 justify-between py-2 text-left font-normal whitespace-normal"
              onClick={() => { commit(`${a.label} ajouté à la note`, withLine(stay, a.id, q * days)); close(); }}>
              {a.label}<span className="shrink-0 text-muted-foreground tabular-nums">{a.parJour ? `${eur(a.prix)} × ${plural(days, "jour")}` : a.prix ? eur(a.prix) : "Offert"}</span>
            </Button>
          );
        })}
      </div>
    </>
  );
}

const METHODS = ["Carte", "Lien de paiement", "Espèces", "Virement"];

function Pay({ stay, amount: asked, close }: { stay: Stay; amount?: number } & Close) {
  const { client, commit, withStay, withDone, article } = useCaisse();
  const { due } = bill(stay, article);
  const [amount, setAmount] = useState(String(asked ?? due).replace(".", ","));
  const [error, setError] = useState("");
  const guest = client(stay.cl), limit = cashLimit(guest);

  function pay(method: string) {
    const received = Math.min(due, Number(amount.replace(/\s/g, "").replace(",", ".")));
    const problem = !(received > 0) ? "Indiquez le montant reçu."
      : method === "Espèces" && cashPaid(stay) + received > limit ? `Les espèces sont limitées par la loi à ${eur(limit)} pour ce client. Prenez le reste par carte ou virement.` : "";
    setError(problem);
    if (problem) return document.getElementById("montant")?.focus();
    const label = `${received < due ? "Paiement partiel" : "Solde"}, ${method.toLowerCase()}`;
    commit(`${eur(received)} enregistrés`, {
      ...withStay(stay.id, { pay: [...stay.pay, { label, amount: received, d: TODAY, auth: method === "Carte" || method === "Lien de paiement" }], ...(method === "Lien de paiement" && { conditions: stay.conditions ?? TODAY }) }),
      ...(isGone(stay) && received >= due && withDone(`regle:${stay.id}`)),
    });
    close();
  }

  return (
    <>
      <SheetHeader>
        <SheetTitle>{isGone(stay) ? "Enregistrer un paiement" : "Encaisser"}</SheetTitle>
        <SheetDescription>{guest.nom}, reste {eur(due)}</SheetDescription>
      </SheetHeader>
      <Field>
        <FieldLabel htmlFor="montant">Montant reçu, en euros</FieldLabel>
        <Input id="montant" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={Boolean(error)} autoComplete="off" className="tabular-nums" />
        <FieldError>{error}</FieldError>
      </Field>
      <div className="grid gap-2" role="group" aria-label="Moyen de paiement">
        {METHODS.map((m) => <Button key={m} variant="outline" className="h-12" onClick={() => pay(m)}>{m}</Button>)}
      </div>
      <p className="text-sm text-muted-foreground">Un montant plus petit enregistre un paiement partiel.</p>
    </>
  );
}

const DEPOSITS = [20, 30, 40, 50, 60, 70, 80, 100];
const BALANCES = [0, 7, 14, 21, 30, 45, 60];
const REFUNDS = [1, 3, 7, 14, 21, 30, 45, 60, 90];
const daysBefore = (n: number) => `${plural(n, "jour")} avant`;

function TermsFields({ value: t, onChange }: { value: Terms; onChange: (t: Terms) => void }) {
  return (
    <>
      <Field className={t.acompte >= 100 ? "col-span-2" : undefined}>
        <FieldLabel htmlFor="acompte">À la réservation</FieldLabel>
        <NativeSelect id="acompte" value={t.acompte} onChange={(e) => onChange({ ...t, acompte: +e.target.value })}>
          {DEPOSITS.map((n) => <option key={n} value={n}>{n} % des nuits</option>)}
        </NativeSelect>
      </Field>
      {t.acompte < 100 && (
        <Field>
          <FieldLabel htmlFor="solde">Solde</FieldLabel>
          <NativeSelect id="solde" value={t.solde} onChange={(e) => onChange({ ...t, solde: +e.target.value })}>
            {BALANCES.map((n) => <option key={n} value={n}>{n ? daysBefore(n) : "À l'arrivée"}</option>)}
          </NativeSelect>
        </Field>
      )}
      <Field className="col-span-2">
        <FieldLabel htmlFor="gratuite">Annulation gratuite</FieldLabel>
        <NativeSelect id="gratuite" value={t.gratuite ?? "jamais"} onChange={(e) => onChange({ ...t, gratuite: e.target.value === "jamais" ? null : +e.target.value })}>
          <option value="jamais">Jamais</option>
          {REFUNDS.map((n) => <option key={n} value={n}>Jusqu'à {daysBefore(n)}</option>)}
        </NativeSelect>
      </Field>
    </>
  );
}

const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

function SeasonForm({ season, close }: { season?: Season } & Close) {
  const { seasons, commit } = useCaisse();
  const rest = Boolean(season && !season.mois);
  const [nom, setNom] = useState(season?.nom ?? "");
  const [from, setFrom] = useState(season?.mois?.[0] ?? 5);
  const [to, setTo] = useState(season?.mois?.[1] ?? 6);
  const [termes, setTermes] = useState(season?.termes ?? seasons[seasons.length - 1].termes);
  const clash = !rest && seasons.find((s) => s.id !== season?.id && s.mois && s.mois[0] <= to && from <= s.mois[1]);
  const error = rest ? "" : from > to ? "Le dernier mois doit suivre le premier." : clash ? `Ces mois sont déjà dans « ${clash.nom} ».` : "";

  function save(e: FormEvent) {
    e.preventDefault();
    if (error || !nom.trim()) return;
    const next: Season = { id: season?.id ?? `s${Date.now()}`, nom: nom.trim(), ...(!rest && { mois: [from, to] as [number, number] }), termes };
    commit("Conditions enregistrées", { seasons: season ? seasons.map((s) => (s.id === season.id ? next : s)) : [next, ...seasons] });
    close();
  }

  return (
    <>
      <SheetHeader><SheetTitle>{season?.nom ?? "Nouvelle saison"}</SheetTitle><SheetDescription>Pour les prochaines réservations.</SheetDescription></SheetHeader>
      <form className="grid grid-cols-2 gap-4" onSubmit={save}>
        {!rest && (
          <>
            <Field className="col-span-2"><FieldLabel htmlFor="saison">Nom</FieldLabel><Input id="saison" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="off" /></Field>
            {([["de", "Premier mois", from, setFrom], ["a", "Dernier mois", to, setTo]] as const).map(([id, label, value, set]) => (
              <Field key={id}>
                <FieldLabel htmlFor={id}>{label}</FieldLabel>
                <NativeSelect id={id} value={value} onChange={(e) => set(+e.target.value)}>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</NativeSelect>
              </Field>
            ))}
            <FieldError className="col-span-2">{error}</FieldError>
          </>
        )}
        <TermsFields value={termes} onChange={setTermes} />
        <Button type="submit" className="col-span-2" disabled={Boolean(error) || !nom.trim()}>Enregistrer</Button>
        {season && !rest && <Button variant="ghost" className="col-span-2" onClick={() => { commit("Saison supprimée", { seasons: seasons.filter((s) => s.id !== season.id) }); close(); }}>Supprimer la saison</Button>}
      </form>
    </>
  );
}

const CANCEL_BY: Record<CancelBy, string> = { client: "Le client", absent: "Non venu", auberge: "L'Auberge" };

function Cancel({ stay, close }: { stay: Stay } & Close) {
  const { client, commit, withStay, article } = useCaisse();
  const b = bill(stay, article);
  // Un client n'est « non venu » qu'à partir du jour d'arrivée.
  const choices = (Object.keys(CANCEL_BY) as CancelBy[]).filter((k) => k !== "absent" || stay.du <= TODAY);
  const [by, setBy] = useState<CancelBy>("client");
  const c = cancellation(stay, b, by);

  function confirm() {
    commit(by === "absent" ? "Absence enregistrée" : "Séjour annulé", withStay(stay.id, {
      annule: { date: TODAY, par: by, du: c.owed, verse: c.compensation },
      pay: c.refund ? [...stay.pay, { label: "Remboursement", amount: -c.refund, d: TODAY }] : stay.pay,
    }));
    close();
  }

  return (
    <>
      <SheetHeader>
        <SheetTitle>Annuler le séjour</SheetTitle>
        <SheetDescription>{client(stay.cl).nom}, {roomOf(stay.room).nom}, {range(stay.du, stay.au)}</SheetDescription>
      </SheetHeader>
      <Field>
        <span id="qui" className="text-sm font-medium">Qui annule ?</span>
        <ToggleGroup type="single" value={by} onValueChange={(v) => v && setBy(v as CancelBy)} aria-labelledby="qui">
          {choices.map((k) => <ToggleGroupItem key={k} value={k}>{CANCEL_BY[k]}</ToggleGroupItem>)}
        </ToggleGroup>
      </Field>
      <dl className="grid gap-1 border-t pt-4" aria-live="polite">
        <Sum label="Déjà payé" value={eur(b.paid)} />
        {by !== "auberge" && <Sum label="Frais d'annulation" value={eur(c.owed)} />}
        <Sum label="À rembourser" value={eur(c.refund)} strong={c.refund > 0} />
        {c.left > 0 && <Sum label="Reste à réclamer" value={eur(c.left)} strong />}
        {c.compensation > 0 && <Sum label="Indemnité à verser au client" value={eur(c.compensation)} strong />}
      </dl>
      {by !== "auberge" && c.owed > 0 && <p className="text-sm text-muted-foreground">Si la chambre est relouée, remboursez les nuits relouées.</p>}
      <Button onClick={confirm}>{by === "absent" ? "Enregistrer l'absence" : "Annuler le séjour"}</Button>
    </>
  );
}

function CaseFile({ stay, dispute }: { stay: Stay; dispute?: Dispute }) {
  const { client, article } = useCaisse();
  const [copied, setCopied] = useState(false);
  const text = caseFile(stay, client(stay.cl), bill(stay, article), dispute);
  async function copy() {
    const area = document.getElementById("dossier") as HTMLTextAreaElement;
    area.select();
    try { await navigator.clipboard.writeText(text); setCopied(true); }
    catch { setCopied(document.execCommand("copy")); }
  }
  return (
    <>
      <SheetHeader><SheetTitle>Dossier de preuves</SheetTitle><SheetDescription>{client(stay.cl).nom}</SheetDescription></SheetHeader>
      <Textarea id="dossier" aria-label="Dossier de preuves" readOnly value={text} className="min-h-96" />
      <Button onClick={copy}>{copied ? "Copié" : "Copier"}</Button>
    </>
  );
}

function Times({ stay, close }: { stay: Stay } & Close) {
  const { commit, withStay } = useCaisse();
  const [prevue, setPrevue] = useState(stay.prevue ?? "16:00");
  const [depart, setDepart] = useState(stay.depart ?? "11:00");
  return (
    <>
      <SheetHeader><SheetTitle>Changer l'horaire</SheetTitle></SheetHeader>
      <form className="grid grid-cols-2 gap-4" onSubmit={(e) => { e.preventDefault(); commit("Horaires enregistrés", withStay(stay.id, { prevue, depart })); close(); }}>
        <Field><FieldLabel htmlFor="prevue">Arrivée prévue</FieldLabel><Input id="prevue" type="time" value={prevue} onChange={(e) => setPrevue(e.target.value)} /></Field>
        <Field><FieldLabel htmlFor="depart">Départ prévu</FieldLabel><Input id="depart" type="time" value={depart} onChange={(e) => setDepart(e.target.value)} /></Field>
        <Button type="submit" className="col-span-2">Enregistrer</Button>
      </form>
    </>
  );
}

function Note({ client, close }: { client: Client } & Close) {
  const { commit, withClient } = useCaisse();
  const [notes, setNotes] = useState(client.notes ?? "");
  return (
    <>
      <SheetHeader><SheetTitle>Notes sur {client.nom}</SheetTitle></SheetHeader>
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); commit("Notes enregistrées", withClient(client.id, { notes: notes.trim() })); close(); }}>
        <Textarea aria-label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <Button type="submit">Enregistrer</Button>
      </form>
    </>
  );
}

function NewArticle({ category, close }: { category: Category } & Close) {
  const { catalogue, commit } = useCaisse();
  const [cat, setCat] = useState(category);
  const [label, setLabel] = useState("");
  const [prix, setPrix] = useState("");
  const price = Number(prix.replace(",", "."));
  const valid = label.trim() && prix.trim() && price >= 0;
  return (
    <>
      <SheetHeader><SheetTitle>Nouvel article</SheetTitle></SheetHeader>
      <form className="grid gap-4" onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        commit(`${label.trim()} ajouté au catalogue`, { catalogue: { ...catalogue, [cat]: [...catalogue[cat], { id: `a${Date.now()}`, label: label.trim(), prix: price }] } });
        close();
      }}>
        <Field>
          <FieldLabel htmlFor="cat">Catégorie</FieldLabel>
          <NativeSelect id="cat" value={cat} onChange={(e) => setCat(e.target.value as Category)}>
            {Object.entries(CATEGORIES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </NativeSelect>
        </Field>
        <Field><FieldLabel htmlFor="label">Nom</FieldLabel><Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} autoComplete="off" /></Field>
        <Field><FieldLabel htmlFor="prix">Prix, en euros</FieldLabel><Input id="prix" inputMode="decimal" value={prix} onChange={(e) => setPrix(e.target.value)} autoComplete="off" /></Field>
        <Button type="submit" disabled={!valid}>Ajouter au catalogue</Button>
      </form>
    </>
  );
}
