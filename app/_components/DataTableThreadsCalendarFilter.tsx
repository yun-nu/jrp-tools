"use client";

import { Table } from "@tanstack/react-table";
import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { useState } from "react";
import { DateRange } from "react-day-picker";
import { ExistingThread } from "../_schemas/Thread";
import { cn } from "../_utils/cn-utils";
import { Button } from "./ui/Button";
import { Calendar } from "./ui/Calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover";

export default function DataTableThreadsCalendarFilter({
  table,
}: {
  table: Table<ExistingThread>;
}) {
  const [open, setOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const now = new Date();
  const initialSelectedState = {
    from: new Date(now.getFullYear(), now.getMonth(), 1),
    to: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
  };
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(
    initialSelectedState
  );

  // Comment minimums have their own chip (DataTableCommentsFilter)
  const handleDateRangeChange = (range: DateRange | undefined) => {
    setDateRange(range);

    if (range?.from && range?.to) {
      table.getColumn("date")?.setFilterValue({
        from: range.from,
        to: range.to,
      });
    } else {
      setDateRange(undefined);
      table.getColumn("date")?.setFilterValue(undefined);
    }

    setOpen(false);
  };

  const resetFilters = () => {
    setDateRange(undefined);
    setSelectedRange(initialSelectedState);
    table.getColumn("date")?.setFilterValue(undefined);
  };

  const formatRange = (range: DateRange) =>
    range.from && range.to && range.from.getTime() !== range.to.getTime()
      ? `${format(range.from, "LLL dd")} – ${format(range.to, "LLL dd")}`
      : format(range.from as Date, "LLL dd");

  const isFiltering = Boolean(dateRange?.from);

  return (
    // A filter chip: dashed when unused, solid with a clear button when active
    <div
      className={cn(
        "inline-flex items-center rounded-full border text-sm",
        isFiltering ? "border-green-700" : "border-dashed"
      )}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="ghost"
            size="sm"
            className="h-8 rounded-full px-3 font-normal"
          >
            <CalendarIcon />
            {dateRange?.from ? `Dates: ${formatRange(dateRange)}` : "Dates"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-4 grid gap-y-4" align="start">
          <Calendar
            mode="range"
            defaultMonth={selectedRange?.from}
            selected={selectedRange}
            onSelect={setSelectedRange}
            autoFocus
          />
          <Button
            className="w-full"
            onClick={() => handleDateRangeChange(selectedRange)}
          >
            Apply filter
          </Button>
        </PopoverContent>
      </Popover>

      {isFiltering && (
        <button
          type="button"
          aria-label="Clear date filter"
          className="p-1.5 mr-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent"
          onClick={resetFilters}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
