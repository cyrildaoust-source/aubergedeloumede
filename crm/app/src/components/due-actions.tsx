import { Button } from "@/components/ui/button";
import { SOURCES, TODAY, type LinkKind, type Stay } from "@/data";
import { addDays, dayMonth, eur } from "@/lib/format";
import type { Due } from "@/payments";
import { useSheet } from "@/sheets";
import { isGone, useCaisse } from "@/store";

const LINKS: string[] = ["acompte", "solde", "nuits"] satisfies LinkKind[];
const linkOf = (s: Stay, d: Due) => s.liens?.[d.kind as LinkKind];

export function dueDetail(s: Stay, d: Due) {
  if (d.state === "paid") return undefined;
  if (d.kind === "plateforme") return `À recevoir ${s.src === "airbnb" ? "d'" : "de "}${SOURCES[s.src]}`;
  const link = linkOf(s, d);
  return [
    d.left < d.amount && `reste ${eur(d.left)}`,
    `${d.state === "late" ? "dû depuis" : "à payer avant"} le ${dayMonth(d.date)}`,
    link && (link.relance ? `relancé le ${dayMonth(link.relance)}` : `lien envoyé le ${dayMonth(link.envoye)}`),
  ].filter(Boolean).join(", ").replace(/^./, (c) => c.toUpperCase());
}

/** L'action utile pour une échéance : envoyer le lien, relancer, ou encaisser sur place. */
export function DueActions({ stay, due }: { stay: Stay; due: Due }) {
  const { client, commit, withLink } = useCaisse();
  const open = useSheet();
  if (due.kind === "plateforme") return null;
  const link = linkOf(stay, due), name = client(stay.cl).nom;
  const onSite = stay.du <= TODAY || isGone(stay) || !LINKS.includes(due.kind);
  if (onSite) {
    if (due.kind === "depart" && stay.au > addDays(TODAY, 1)) return null;
    return <Button variant="outline" onClick={() => open({ kind: "pay", stay, amount: due.left })}>Encaisser</Button>;
  }
  if (link?.relance === TODAY || link?.envoye === TODAY) return <span className="text-sm text-muted-foreground">{link.relance ? "Relancé" : "Envoyé"} aujourd'hui</span>;
  return (
    <Button variant="outline" onClick={() => commit(link ? `${name} : relance envoyée` : `${name} : lien envoyé`, withLink(stay, due.kind as LinkKind))}>
      {link ? "Relancer" : "Envoyer le lien"}
    </Button>
  );
}
