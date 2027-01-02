import * as React from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function ToggleGroup({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return <ToggleGroupPrimitive.Root data-slot="toggle-group" className={cn("flex w-fit max-w-full overflow-x-auto gap-1 rounded-full bg-accent p-1", className)} {...props} />;
}

function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn("h-10 min-w-11 shrink-0 rounded-full px-4 whitespace-nowrap hover:bg-border focus-visible:outline-2 focus-visible:-outline-offset-2 data-[state=on]:bg-background data-[state=on]:font-medium", className)}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
