import * as React from "react";
import { Label as LabelPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function Field({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field" className={cn("grid min-w-0 content-start gap-1.5", className)} {...props} />;
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return <LabelPrimitive.Root data-slot="field-label" className={cn("text-sm font-medium", className)} {...props} />;
}

function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return props.children ? <p data-slot="field-error" role="alert" className={cn("text-sm text-destructive", className)} {...props} /> : null;
}

export { Field, FieldLabel, FieldError };
