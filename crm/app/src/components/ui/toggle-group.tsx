import * as React from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function ToggleGroup({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return <ToggleGroupPrimitive.Root data-slot="toggle-group" className={cn("flex w-fit max-w-full overflow-x-auto rounded-md border border-input", className)} {...props} />;
}

function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn("h-11 min-w-11 shrink-0 border-l border-input px-4 whitespace-nowrap first:border-l-0 hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 data-[state=on]:bg-accent data-[state=on]:font-medium", className)}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
