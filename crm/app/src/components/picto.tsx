import breakfast from "../../../../assets/picto/breakfast.svg?raw";
import bed from "../../../../assets/picto/bed.svg?raw";
import fridge from "../../../../assets/picto/fridge.svg?raw";
import grape from "../../../../assets/picto/grape.svg?raw";
import heart from "../../../../assets/picto/heart.svg?raw";
import towel from "../../../../assets/picto/towel.svg?raw";
import wave from "../../../../assets/picto/wave.svg?raw";

import type { Category, Check } from "@/data";
import { cn } from "@/lib/utils";

const PICTOS = { breakfast, bed, fridge, grape, heart, towel, wave };
export type PictoName = keyof typeof PICTOS;

export const CATEGORY_PICTO: Record<Category, PictoName> = { pdj: "breakfast", minibar: "fridge", activites: "grape", extras: "heart" };
export const CHECK_PICTO: Record<Check, PictoName> = { draps: "bed", serv: "towel", mini: "fridge" };

/** Les pictogrammes dessinés pour l'auberge. */
export function Picto({ name, className }: { name: PictoName; className?: string }) {
  return <span aria-hidden className={cn("block size-8 shrink-0 [&>svg]:size-full", className)} dangerouslySetInnerHTML={{ __html: PICTOS[name] }} />;
}
