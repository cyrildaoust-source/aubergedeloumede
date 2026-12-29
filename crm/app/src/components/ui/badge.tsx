import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex w-fit shrink-0 items-center rounded-md border px-2 py-0.5 text-sm whitespace-nowrap", {
  variants: {
    variant: {
      outline: "",
      success: "border-success/40 text-success",
      warning: "border-warning/40 text-warning",
      destructive: "border-destructive/40 text-destructive",
    },
  },
  defaultVariants: { variant: "outline" },
});

function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge };
