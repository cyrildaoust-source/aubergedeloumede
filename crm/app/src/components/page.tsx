import type { ReactNode } from "react";
import { ChevronLeftIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function PageHeader({ title, back, children }: { title: string; description?: ReactNode; back?: [string, string]; children?: ReactNode }) {
  return (
    <header className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-3">
      <div className="flex items-center gap-2">
        {back && <a href={back[0]} aria-label={back[1]} className="-ml-2 grid size-11 place-content-center rounded-full hover:bg-accent focus-visible:outline-2"><ChevronLeftIcon className="size-6" /></a>}
        <h1 className="font-serif text-[2rem] leading-none font-semibold tracking-[-0.01em] sm:text-5xl">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

export function Rows({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("divide-y", className)} {...props} />;
}

/** Une ligne de liste : un repère à gauche, le texte, une action à droite. */
export function Row({ lead, title, detail, children, muted }: { lead?: ReactNode; title: ReactNode; detail?: ReactNode; children?: ReactNode; muted?: boolean }) {
  return (
    <li className={cn("flex min-h-14 items-center gap-x-4 gap-y-2 py-2.5 max-sm:flex-wrap", muted && "text-muted-foreground")}>
      {lead && <span className="min-w-20 shrink-0 text-right font-medium tabular-nums max-sm:text-left">{lead}</span>}
      <div className="min-w-0 flex-1">
        <p className={cn("text-base leading-snug", !muted && "font-medium")}>{title}</p>
        {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
      </div>
      {children && <div className="flex shrink-0 items-center gap-2">{children}</div>}
    </li>
  );
}

export function Details({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-sm text-muted-foreground">{k}</dt>
          <dd className="font-medium wrap-anywhere whitespace-pre-line">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Quelques faits côte à côte, sans tableau. */
export function Facts({ items, className }: { items: [string, ReactNode][]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-2 gap-4", className)}>
      {items.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="min-w-0"><dt className="text-sm text-muted-foreground">{k}</dt><dd className="text-base font-semibold tabular-nums">{v}</dd></div>
      ))}
    </dl>
  );
}

export const TextLink = ({ className, ...props }: React.ComponentProps<"a">) => (
  <a className={cn("underline decoration-input underline-offset-4 hover:decoration-current focus-visible:outline-2", className)} {...props} />
);
