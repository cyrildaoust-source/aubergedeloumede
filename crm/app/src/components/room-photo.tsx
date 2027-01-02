import c1 from "@/photos/c1.webp?inline";
import c2 from "@/photos/c2.webp?inline";
import c3 from "@/photos/c3.webp?inline";
import c4 from "@/photos/c4.webp?inline";
import sj from "@/photos/sj.webp?inline";
import so from "@/photos/so.webp?inline";
import st from "@/photos/st.webp?inline";
import { cn } from "@/lib/utils";

const PHOTOS: Record<string, string> = { c1, c2, c3, c4, st, sj, so };

export function RoomPhoto({ room, className }: { room: string; className?: string }) {
  return <img src={PHOTOS[room]} alt="" width={800} height={500} className={cn("object-cover", className)} />;
}
