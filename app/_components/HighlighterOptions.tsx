"use client";

import { Target, X } from "lucide-react";
import { useState } from "react";
import {
  AcSubsetMode,
  AcThreadFinder,
} from "../_hooks/threads/useAcThreadFinder";
import { cn } from "../_utils/cn-utils";
import { Button } from "./ui/Button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/Select";

interface SubsetHighlighterProps {
  finder: AcThreadFinder;
  isActive: boolean;
  setIsActive: (isActive: boolean) => void;
}

const MONTH_OPTIONS = Array.from({ length: 6 }, (_, months) => ({
  value: String(months),
  label:
    months === 0
      ? "This month"
      : `This month + past ${months === 1 ? "month" : `${months} months`}`,
  short: months === 0 ? "this month" : `past ${months + 1} months`,
}));

// "Find AC threads" filter chip: a search through every thread on the tab for
// ones that can still be submitted for this month's AC. While it's on, the
// table shows only the threads it found (see useAcThreadFinder)
export default function HighlighterOptions({
  finder,
  isActive,
  setIsActive,
}: SubsetHighlighterProps) {
  const {
    foundThreads,
    subsetMode,
    setSubsetMode,
    months,
    setMonths,
    acLength,
    minThreads: minThreadsAc,
    maxThreads: maxThreadsAc,
  } = finder;

  const [open, setOpen] = useState(false);

  const foundCount = foundThreads.length;
  const foundComments = foundThreads.reduce(
    (sum, thread) => sum + thread.commentCount,
    0,
  );

  const modes: { value: AcSubsetMode; label: string; help: string }[] = [
    {
      value: "oldest",
      label: "Oldest",
      help: `Fewest threads that reach ${acLength} comments, preferring older ones.`,
    },
    {
      value: "newest",
      label: "Newest",
      help: `Fewest threads that reach ${acLength} comments, preferring newer ones.`,
    },
    {
      value: "acLength",
      label: `Each ≥${acLength}`,
      help: `Every thread with at least ${acLength} comments on its own.`,
    },
  ];
  const currentMode =
    modes.find(({ value }) => value === subsetMode) ?? modes[0];
  const monthOption = MONTH_OPTIONS[months] ?? MONTH_OPTIONS[0];

  const threadRange =
    minThreadsAc === maxThreadsAc
      ? `${minThreadsAc}`
      : `${minThreadsAc}–${maxThreadsAc}`;

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border text-sm",
        isActive ? "border-green-700" : "border-dashed",
      )}
    >
      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          // Opening the finder starts the search
          if (nextOpen) setIsActive(true);
        }}
      >
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-full px-3 font-normal"
          >
            <Target />
            {isActive
              ? `AC: ${currentMode.label.toLowerCase()} · ${
                  monthOption.short
                } · ${foundCount} found`
              : "Find AC threads"}
          </Button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-80 p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="font-semibold">Find threads for AC</p>
            <p className="text-sm text-muted-foreground">
              {acLength} comments over {threadRange} thread
              {maxThreadsAc === 1 ? "" : "s"}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span id="ac-finder-pick" className="text-sm font-medium">
              Pick
            </span>
            <div
              role="group"
              aria-labelledby="ac-finder-pick"
              className="grid grid-cols-3 gap-1 p-1 rounded-md bg-muted"
            >
              {modes.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={subsetMode === value}
                  onClick={() => setSubsetMode(value)}
                  className={cn(
                    "h-8 rounded-sm text-sm transition-colors",
                    subsetMode === value
                      ? "bg-background font-semibold shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">{currentMode.help}</p>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="ac-finder-months" className="text-sm font-medium">
              From threads started
            </label>
            <Select
              value={String(months)}
              onValueChange={(value) => setMonths(Number(value))}
            >
              <SelectTrigger id="ac-finder-months">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTH_OPTIONS.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div
            role="status"
            className={cn(
              "p-3 rounded-md text-sm",
              foundCount
                ? "bg-green-700/10 text-green-800 dark:text-green-300"
                : "bg-muted text-muted-foreground",
            )}
          >
            {foundCount
              ? `Found ${foundCount} thread${
                  foundCount === 1 ? "" : "s"
                } · ${foundComments} comments`
              : subsetMode === "acLength"
                ? `No thread has ${acLength}+ comments yet.`
                : `No group of threads reaches ${acLength} comments yet.`}
          </div>

          <p className="text-xs text-muted-foreground">
            Searches every thread on this tab, skipping threads already used
            for AC. While it&apos;s on, the list shows only what it found.
          </p>
        </PopoverContent>
      </Popover>

      {isActive && (
        <button
          type="button"
          aria-label="Stop finding AC threads"
          className="p-1.5 mr-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent"
          onClick={() => setIsActive(false)}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
