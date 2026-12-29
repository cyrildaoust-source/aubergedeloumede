import * as React from "react";

import { cn } from "@/lib/utils";

function Alert({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-destructive/50 bg-card p-4 [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-destructive", className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="alert-title" className={cn("font-semibold text-destructive", className)} {...props} />;
}

function AlertDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="alert-description" className={className} {...props} />;
}

export { Alert, AlertTitle, AlertDescription };
