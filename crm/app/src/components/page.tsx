import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PageHeader({ title, description, children }: { title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && <p className="mt-1 max-w-[62ch] text-muted-foreground">{description}</p>}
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
    <li className={cn("flex flex-wrap items-center gap-x-4 gap-y-3 py-3 first:pt-0 last:pb-0", muted && "text-muted-foreground")}>
      {lead && <span className="w-24 shrink-0 text-sm tabular-nums max-sm:w-full">{lead}</span>}
      <div className="min-w-48 flex-1">
        <p className={cn(!muted && "font-medium")}>{title}</p>
        {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </li>
  );
}

export function Details({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 gap-y-2">
      {items.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="wrap-anywhere whitespace-pre-line">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export const TextLink = ({ className, ...props }: React.ComponentProps<"a">) => (
  <a className={cn("underline decoration-input underline-offset-4 hover:decoration-current focus-visible:outline-2", className)} {...props} />
);
