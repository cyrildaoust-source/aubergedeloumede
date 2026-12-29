import { CheckIcon, TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Client } from "@/data";
import { useCaisse } from "@/store";

export function Allergy({ client, room }: { client: Client; detail?: string; room?: string }) {
  const { commit, withDone, done } = useCaisse();
  const key = `allergie:${client.id}`;
  if (!client.allergie) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-destructive-soft py-3 pr-3 pl-5">
      <TriangleAlertIcon aria-hidden className="size-5 shrink-0 text-destructive" />
      <p className="min-w-40 flex-1 text-base leading-snug font-medium text-destructive">{client.allergie}{room && `, ${room}`}</p>
      {done[key]
        ? <span className="flex items-center gap-1.5 min-h-11 pr-3 font-medium"><CheckIcon aria-hidden className="size-4" />Cuisine prévenue</span>
        : <Button variant="light" onClick={() => commit("Cuisine prévenue", withDone(key))}>Prévenir la cuisine</Button>}
    </div>
  );
}
