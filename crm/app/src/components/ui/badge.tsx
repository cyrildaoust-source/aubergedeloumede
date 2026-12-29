import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-1 text-sm leading-none font-medium whitespace-nowrap", {
  variants: {
    variant: {
      outline: "bg-accent text-foreground",
      success: "bg-success-soft text-success",
      warning: "bg-warning-soft text-warning",
      pool: "bg-pool-soft text-pool",
      destructive: "bg-destructive-soft text-destructive",
    },
  },
  defaultVariants: { variant: "outline" },
});

function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge };
