"use client";

import { Table } from "@tanstack/react-table";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useNumberInput } from "../_hooks/useNumberInput";
import { ExistingThread } from "../_schemas/Thread";
import { cn } from "../_utils/cn-utils";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Label } from "./ui/Label";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover";

// "Min. comments" filter chip: hides threads under a number of comments this
// month and/or in total. Lives beside the Dates chip
export default function DataTableCommentsFilter({
  table,
}: {
  table: Table<ExistingThread>;
}) {
  const [open, setOpen] = useState(false);

  const current = useNumberInput(undefined);
  const total = useNumberInput(undefined);

  // Read the applied filters, not the inputs, which change while typing
  const minComments = table.getColumn("commentCount")?.getFilterValue() as
    | number
    | undefined;
  const minTotal = table.getColumn("totalCommentCount")?.getFilterValue() as
    | number
    | undefined;
  const isFiltering = minComments !== undefined || minTotal !== undefined;

  const label = [
    minComments !== undefined && `${minComments}+ this month`,
    minTotal !== undefined && `${minTotal}+ total`,
  ]
    .filter(Boolean)
    .join(" · ");

  // An empty box means "no minimum"
  const readInput = ({ value, number }: ReturnType<typeof useNumberInput>) =>
    value === "" || value === "undefined" ? undefined : number;

  const applyFilters = () => {
    table.getColumn("commentCount")?.setFilterValue(readInput(current));
    table.getColumn("totalCommentCount")?.setFilterValue(readInput(total));
    setOpen(false);
  };

  const resetFilters = () => {
    current.reset();
    total.reset();
    table.getColumn("commentCount")?.setFilterValue(undefined);
    table.getColumn("totalCommentCount")?.setFilterValue(undefined);
  };

  const fields = [
    { id: "min-comments", label: "Comments this month", input: current },
    { id: "min-total-comments", label: "Comments in total", input: total },
  ];

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border text-sm",
        isFiltering ? "border-green-700" : "border-dashed"
      )}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-full px-3 font-normal"
          >
            {isFiltering ? `Comments: ${label}` : (
              <>
                <Plus />
                Min. comments
              </>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-4 grid gap-4" align="start">
          <p className="font-semibold">Minimum comments</p>
          {fields.map(({ id, label, input }) => (
            <div className="flex items-center justify-between gap-2" key={id}>
              <Label htmlFor={id}>{label}</Label>
              <Input
                id={id}
                type="number"
                min={0}
                placeholder="Any"
                value={input.value === "undefined" ? "" : input.value}
                onChange={input.handleChange}
                className="w-16 h-8 text-center"
                onKeyDown={(e) => e.key === "Enter" && applyFilters()}
              />
            </div>
          ))}
          <Button className="w-full" onClick={applyFilters}>
            Apply filter
          </Button>
        </PopoverContent>
      </Popover>

      {isFiltering && (
        <button
          type="button"
          aria-label="Clear comment filters"
          className="p-1.5 mr-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent"
          onClick={resetFilters}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
