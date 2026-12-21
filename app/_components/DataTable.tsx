"use client";

import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import { Search, X } from "lucide-react";
import { ReactNode, useMemo, useState } from "react";
import { useAcThreadFinder } from "../_hooks/threads/useAcThreadFinder";
import useLocalStorage from "../_hooks/useLocalStorage";
import { ExistingCharacter } from "../_schemas/Character";
import { ExistingThread } from "../_schemas/Thread";
import DataTableActivityOptions from "./DataTableActivityOptions";
import DataTableViewOptions from "./DataTableViewOptions";
import ThreadCard from "./ThreadCard";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/Table";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<ExistingThread, TValue>[];
  data: TData[];
  showActions?: boolean;
  acLength: ExistingCharacter["acLength"];
  minThreadsAc?: ExistingCharacter["minThreadsAc"];
  maxThreadsAc?: ExistingCharacter["maxThreadsAc"];
  activeTab: string;
  // Toolbar slots: the status tabs go first, page actions (Export, New thread) last
  toolbarStart?: ReactNode;
  toolbarEnd?: ReactNode;
}

export default function DataTable({
  columns,
  data,
  showActions = false,
  acLength,
  activeTab,
  toolbarStart,
  toolbarEnd,
}: DataTableProps<ExistingThread, any>) {
  const [sorting, setSorting] = useState<SortingState>([
    {
      id: "date",
      desc: true,
    },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    actions: showActions,
    commentCount: showActions,
    usedForAc: showActions,
    totalCommentCount: false,
  });
  const [globalFilter, setGlobalFilter] = useState("");

  const tracksComments = activeTab !== "ooc";

  // The AC finder: while it's on, the table shows only the threads it found,
  // searched from every thread on the tab (search and filters still apply)
  const [highlightAcLength, setHighlightAcLength] = useLocalStorage(
    "highlightAcLength",
    false
  );
  const isFindingAc = Boolean(
    showActions && acLength && highlightAcLength && tracksComments
  );
  const acFinder = useAcThreadFinder(data, isFindingAc);
  const tableData = useMemo(() => {
    if (!isFindingAc) return data;
    const foundIds = new Set(acFinder.foundThreads.map(({ id }) => id));
    return data.filter(({ id }) => foundIds.has(id));
  }, [data, isFindingAc, acFinder.foundThreads]);

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _, filterValue) => {
      const terms: string[] = filterValue
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      const fieldsToSearch = ["type", "blurb", "threadPartner"];

      return terms.every((term) =>
        fieldsToSearch.some((field) => {
          const value = row.getValue(field);
          return String(value ?? "")
            .toLowerCase()
            .includes(term);
        })
      );
    },
  });

  const rows = table.getRowModel().rows;
  const emptyMessage = isFindingAc
    ? "No threads match this AC search."
    : "No threads found.";
  const filteredRows = table.getFilteredRowModel().rows;
  const filteredCount = filteredRows.length;
  const commentsThisMonth = filteredRows.reduce(
    (sum, row) => sum + (row.original.commentCount ?? 0),
    0
  );

  return (
    <div className="flex flex-col gap-4">
      {/* One toolbar: tabs, then search, columns and page actions */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        {toolbarStart}

        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <div className="relative flex-1 min-w-[200px] sm:flex-none sm:w-[240px]">
            <Search
              aria-hidden="true"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
            />
            <Input
              className="text-sm pl-8 pr-9"
              placeholder="Search threads"
              aria-label="Search threads"
              value={globalFilter ?? ""}
              onChange={(e) => setGlobalFilter(e.target.value)}
            />
            {globalFilter && (
              <button
                type="button"
                aria-label="Clear search"
                className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded text-muted-foreground hover:text-foreground"
                onClick={() => setGlobalFilter("")}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Columns only apply to the table, which phones don't show */}
          <div className="hidden md:block">
            <DataTableViewOptions
              table={table}
              storageKey={
                showActions ? "hiddenColumns" : "hiddenColumnsPublic"
              }
            />
          </div>

          {toolbarEnd}
        </div>
      </div>

      {showActions && tracksComments && (
        <DataTableActivityOptions
          table={table}
          isFindingAc={isFindingAc}
          setIsFindingAc={setHighlightAcLength}
          acFinder={acFinder}
        />
      )}

      {/* Desktop: table */}
      <div className="hidden md:block rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      className="h-auto px-3.5 py-3 bg-muted/50 text-left text-[13px] font-medium"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="px-3.5 py-3 text-left align-top [&:has([role=checkbox])]:pr-3.5"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Phones: one card per thread */}
      {rows.length ? (
        <ul className="flex flex-col gap-3 md:hidden">
          {rows.map((row) => (
            <ThreadCard
              key={row.id}
              row={row}
              showActions={showActions}
              tracksComments={tracksComments}
            />
          ))}
        </ul>
      ) : (
        <p className="py-8 text-center text-muted-foreground md:hidden">
          {emptyMessage}
        </p>
      )}

      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <span>
          {filteredCount} thread{filteredCount === 1 ? "" : "s"}
          {showActions &&
            tracksComments &&
            ` · ${commentsThisMonth} comment${
              commentsThisMonth === 1 ? "" : "s"
            } this month`}
        </span>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
