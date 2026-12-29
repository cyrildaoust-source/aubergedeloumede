import type { ReactNode } from "react";

import { Allergy } from "@/components/allergy";
import { PageHeader, Row, Rows, TextLink } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OFFERS, ROOMS, TODAY } from "@/data";
import { addDays, dayMonth, eur, plural } from "@/lib/format";
import { claims, REASONS } from "@/payments";
import { DueActions } from "@/components/due-actions";
import { useSheet } from "@/sheets";
import { bill, isGone, isReady, roomOf, useCaisse } from "@/store";

type Task = { key: string; when: ReactNode; title: string; detail: string; done?: string; action?: ReactNode };

export function Today() {
  const store = useCaisse();
  const { stays, client, rooms, requests, done, article, commit, withDone, withClient, withLine, disputes, stay } = store;
  const open = useSheet();

  const arrivals = stays.filter((s) => s.du === TODAY);
  const departures = stays.filter((s) => s.au === TODAY);
  const leavingTomorrow = stays.filter((s) => s.au === addDays(TODAY, 1));
  const toPrepare = ROOMS.filter((r) => !isReady(rooms[r.id]));
  const waiting = requests.filter((r) => r.status === "new");
  const breakfasts = stays.filter((s) => s.pdj && s.du <= TODAY && s.au > TODAY).reduce((n, s) => n + s.ad + s.enf, 0);
  const late = stays.filter((s) => s.au < TODAY && (bill(s, article).due > 0 || done[`regle:${s.id}`]));
  // Arrivées d'aujourd'hui et de demain dont les nuits auraient déjà dû être payées.
  const unpaid = stays.filter((s) => s.du >= TODAY && s.du <= addDays(TODAY, 1))
    .flatMap((s) => claims(s, bill(s, article)).filter((d) => d.state === "late").map((d) => ({ s, d })));
  const disputed = disputes.filter((d) => d.status === "open");

  const mark = (key: string, label: string) => ({
    done: done[key] && `Fait à ${done[key]}`,
    action: <Button variant="outline" onClick={() => commit(label, withDone(key))}>{label}</Button>,
  });

  const tasks: Task[] = [
    ...disputed.map((d): Task => {
      const s = stay(d.stay)!;
      return {
        key: `litige${d.id}`, when: <span className="text-destructive">Avant le {dayMonth(d.limite)}</span>, title: `Répondre au litige de ${client(s.cl).nom}`, detail: `${eur(d.amount)}, ${REASONS[d.motif].toLowerCase()}`,
        action: <Button asChild variant="outline"><a href="#paiements">Voir le litige</a></Button>,
      };
    }),
    ...unpaid.map(({ s, d }): Task => ({
      key: `arrivee${s.id}`, when: s.du === TODAY ? "À l'arrivée" : "Avant demain", title: `Encaisser ${client(s.cl).nom} : ${d.label.toLowerCase()}`, detail: `${roomOf(s.room).nom}, dû depuis le ${dayMonth(d.date)}`,
      action: <DueActions stay={s} due={d} />,
    })),
    ...departures.map((s): Task => {
      const { due } = bill(s, article);
      return {
        key: `solde${s.id}`, when: `Avant ${s.depart ?? "11:00"}`, title: `Encaisser ${client(s.cl).nom} avant son départ`, detail: `${roomOf(s.room).nom}, reste ${eur(due)}`,
        done: due ? undefined : "Réglé", action: <Button onClick={() => open({ kind: "pay", stay: s })}>Encaisser {eur(due)}</Button>,
      };
    }),
    ...departures.map((s): Task => ({
      key: `avis${s.id}`, when: "Au départ", title: `Demander un avis Google à ${client(s.cl).nom}`, detail: "Le QR code est sur le comptoir", ...mark(`${s.id}:avis`, "Avis demandé"),
    })),
    {
      key: "chambres", when: "Avant 16:00", title: toPrepare.length ? `Préparer ${plural(toPrepare.length, "chambre")}` : "Préparer les chambres", detail: toPrepare.map((r) => r.nom).join(", ") || "Toutes sont prêtes",
      done: toPrepare.length ? undefined : "Prêtes", action: <Button asChild variant="outline"><a href="#chambres">Voir les chambres</a></Button>,
    },
    ...late.map((s): Task => {
      const { due } = bill(s, article);
      return {
        key: `retard${s.id}`, when: due ? <span className="text-destructive">En retard</span> : "", title: `Paiement en retard : ${client(s.cl).nom}`, detail: `${roomOf(s.room).nom}, parti le ${dayMonth(s.au)}${due ? `, ${eur(due)} dus` : ""}`,
        done: due ? undefined : "Réglé", action: <Button variant="outline" onClick={() => open({ kind: "pay", stay: s })}>Enregistrer un paiement</Button>,
      };
    }),
    {
      key: "demandes", when: "Aujourd'hui", title: waiting.length ? `Répondre à ${plural(waiting.length, "demande")} du site` : "Répondre aux demandes du site", detail: waiting.map((r) => r.nom).join(", ") || "Toutes ont une réponse",
      done: waiting.length ? undefined : "À jour", action: <Button asChild variant="outline"><a href="#demandes">Voir les demandes</a></Button>,
    },
    ...leavingTomorrow.map((s): Task => ({
      key: `carte${s.id}`, when: "Ce soir", title: "Déposer la carte de remerciement", detail: `${roomOf(s.room).nom}, ${client(s.cl).nom} part demain`, ...mark(`${s.id}:carte`, "Carte déposée"),
    })),
  ];
  const left = tasks.filter((t) => !t.done).length;

  const movements = [
    ...departures.map((s) => ({ s, time: s.parti ?? s.depart ?? "11:00", label: s.parti ? "Parti" : "Départ" })),
    ...arrivals.map((s) => ({ s, time: s.reelle ?? s.prevue ?? "16:00", label: s.reelle ? "Arrivé" : "Arrivée" })),
  ].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      <PageHeader title="Aujourd'hui" description={`Jeudi 16 juillet. ${plural(arrivals.length, "arrivée")}, ${plural(departures.length, "départ")}, ${plural(toPrepare.length, "chambre")} à préparer.`}>
        <Button onClick={() => open({ kind: "booking" })}>Nouvelle réservation</Button>
      </PageHeader>
      {stays.filter((s) => s.au > TODAY && s.du <= TODAY && client(s.cl).allergie).map((s) => (
        <Allergy key={s.id} client={client(s.cl)} detail={`${roomOf(s.room).nom}, ${s.du === TODAY ? "arrivée ce soir" : "en séjour"}. Prévenir la cuisine avant le petit-déjeuner de demain.`} />
      ))}
      <Card>
        <CardHeader><CardTitle>À faire</CardTitle><CardDescription>{left ? `${left} sur ${tasks.length}` : "Tout est fait"}</CardDescription></CardHeader>
        <Rows>
          {tasks.map((t) => <Row key={t.key} lead={t.when || "\u00a0"} title={t.title} detail={t.detail} muted={Boolean(t.done)}>{t.done ?? t.action}</Row>)}
        </Rows>
      </Card>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Arrivées et départs</CardTitle><CardDescription>Demain, {plural(breakfasts, "petit-déjeuner", "petits-déjeuners")}</CardDescription></CardHeader>
          <Rows>
            {movements.map(({ s, time, label }) => (
              <Row key={s.id} lead={`${label} ${time}`} title={<TextLink href={`#sejour-${s.id}`}>{client(s.cl).nom}</TextLink>} detail={`${roomOf(s.room).nom}, ${plural(s.ad + s.enf, "personne")}`} />
            ))}
          </Rows>
        </Card>
        <Card>
          <CardHeader><CardTitle>À proposer</CardTitle></CardHeader>
          <Rows>
            {OFFERS.map((o) => {
              const s = stay(o.stay)!, guest = client(s.cl), a = article(o.article), key = `offre:${o.id}`;
              if (isGone(s)) return null;
              return (
                <Row key={o.id} title={`${a.label}, ${eur(a.prix * o.q)}`} detail={`${guest.nom}. ${o.why}.`} muted={Boolean(done[key])}>
                  {done[key] ? (guest.refus.includes(a.label) ? "Refusé" : "Ajouté à la note") : (
                    <>
                      <Button variant="outline" onClick={() => commit("Ajouté à la note", { ...withLine(s, a.id, o.q), ...withClient(guest.id, { acc: [...guest.acc, a.label] }), ...withDone(key) })}>Ajouter</Button>
                      <Button variant="ghost" onClick={() => commit("Refus noté", { ...withClient(guest.id, { refus: [...guest.refus, a.label] }), ...withDone(key) })}>Refusé</Button>
                    </>
                  )}
                </Row>
              );
            })}
          </Rows>
        </Card>
      </div>
    </>
  );
}
