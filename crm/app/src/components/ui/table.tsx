import * as React from "react";

import { cn } from "@/lib/utils";

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table data-slot="table" className={cn("w-full tabular-nums", className)} {...props} />
    </div>
  );
}

const TableHeader = (props: React.ComponentProps<"thead">) => <thead data-slot="table-header" {...props} />;
const TableBody = ({ className, ...props }: React.ComponentProps<"tbody">) => (
  <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />
);
const TableFooter = ({ className, ...props }: React.ComponentProps<"tfoot">) => <tfoot data-slot="table-footer" className={cn("border-t", className)} {...props} />;
const TableRow = ({ className, ...props }: React.ComponentProps<"tr">) => <tr data-slot="table-row" className={cn("border-b", className)} {...props} />;
const TableHead = ({ className, ...props }: React.ComponentProps<"th">) => (
  <th data-slot="table-head" className={cn("h-10 pr-4 text-left text-sm font-normal whitespace-nowrap text-muted-foreground last:pr-0", className)} {...props} />
);
const TableCell = ({ className, ...props }: React.ComponentProps<"td">) => (
  <td data-slot="table-cell" className={cn("py-3 pr-4 align-top last:pr-0", className)} {...props} />
);

export { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell };
