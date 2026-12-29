import { TriangleAlertIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { Client } from "@/data";
import { useCaisse } from "@/store";

export function Allergy({ client, detail }: { client: Client; detail?: string }) {
  const { commit, withDone, done } = useCaisse();
  const key = `allergie:${client.id}`;
  if (!client.allergie) return null;
  return (
    <Alert>
      <TriangleAlertIcon />
      <div className="min-w-56 flex-1">
        <AlertTitle>{client.allergie}</AlertTitle>
        <AlertDescription>{done[key] ? `Cuisine prévenue à ${done[key]}.` : detail ?? "La cuisine n'est pas encore prévenue."}</AlertDescription>
      </div>
      {!done[key] && <Button variant="outline" onClick={() => commit("Cuisine prévenue", withDone(key))}>Cuisine prévenue</Button>}
    </Alert>
  );
}
