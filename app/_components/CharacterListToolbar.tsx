"use client";

import { ArrowUpDown, Search, X } from "lucide-react";
import {
  CHARACTER_STATUS_OPTIONS,
  CharacterStatusFilter,
  isCharacterStatusFilter,
} from "../_utils/character-list";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Tabs, TabsList, TabsTrigger } from "./ui/Tabs";

type CharacterListToolbarProps = {
  status: CharacterStatusFilter;
  onStatusChange: (status: CharacterStatusFilter) => void;
  counts: Record<CharacterStatusFilter, number>;
  search: string;
  onSearchChange: (search: string) => void;
  onReorder: () => void;
};

export default function CharacterListToolbar({
  status,
  onStatusChange,
  counts,
  search,
  onSearchChange,
  onReorder,
}: CharacterListToolbarProps) {
  // Reorder works on the open tab
  const canReorder = counts[status] >= 2;

  return (
    <div className="flex flex-col sm:flex-row w-full sm:items-center justify-between gap-4">
      <Tabs
        value={status}
        onValueChange={(value) =>
          isCharacterStatusFilter(value) && onStatusChange(value)
        }
      >
        <TabsList>
          {CHARACTER_STATUS_OPTIONS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value} className="gap-1.5">
              {label}
              <span className="text-muted-foreground">{counts[value]}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 sm:flex-none sm:w-[200px]">
          <Search
            aria-hidden="true"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
          />
          <Input
            type="search"
            className="h-9 text-sm pl-8 pr-8 [&::-webkit-search-cancel-button]:hidden"
            placeholder="Search characters"
            aria-label="Search characters"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && onSearchChange("")}
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded text-muted-foreground hover:text-foreground"
              onClick={() => onSearchChange("")}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <Button
          variant="outline"
          onClick={onReorder}
          disabled={!canReorder}
          title={
            canReorder
              ? "Reorder the characters on this tab"
              : "This tab needs at least two characters to reorder"
          }
        >
          <ArrowUpDown />
          Reorder
        </Button>
      </div>
    </div>
  );
}
