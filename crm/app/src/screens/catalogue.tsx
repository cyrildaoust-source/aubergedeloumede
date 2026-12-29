import { useState } from "react";

import { PageHeader } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CATEGORIES, type Category } from "@/data";
import { eur } from "@/lib/format";
import { useSheet } from "@/sheets";
import { useCaisse } from "@/store";

export function Catalogue() {
  const { catalogue } = useCaisse();
  const open = useSheet();
  const [category, setCategory] = useState<Category>("pdj");
  const partners = category === "activites";
  return (
    <>
      <PageHeader title="Catalogue" description="Ce qui peut s'ajouter à une note. Les prix sont des exemples.">
        <Button onClick={() => open({ kind: "article", category })}>Nouvel article</Button>
      </PageHeader>
      <ToggleGroup type="single" value={category} onValueChange={(v) => v && setCategory(v as Category)} aria-label="Catégorie">
        {Object.entries(CATEGORIES).map(([k, l]) => <ToggleGroupItem key={k} value={k}>{l}</ToggleGroupItem>)}
      </ToggleGroup>
      <Card>
        <Table>
          <TableHeader><tr className="border-b"><TableHead>Article</TableHead>{partners && <><TableHead>Partenaire</TableHead><TableHead>Commission</TableHead></>}<TableHead className="text-right">Prix</TableHead></tr></TableHeader>
          <TableBody>
            {catalogue[category].map((a) => (
              <TableRow key={a.id}>
                <TableCell>{a.label}{a.unit && <span className="block text-sm text-muted-foreground">{a.unit}</span>}</TableCell>
                {partners && <><TableCell>{a.partenaire}</TableCell><TableCell>{a.com}</TableCell></>}
                <TableCell className="text-right whitespace-nowrap">{a.prix ? eur(a.prix) : "Offert"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
