"use client";

import { ColumnDef, Row } from "@tanstack/react-table";
import { startOfDay } from "date-fns";
import { ArrowUpDown } from "lucide-react";
import { ExistingThread } from "../_schemas/Thread";
import { formatThreadDate } from "../_utils/util-functions";
import CheckboxUsedForAc from "./CheckboxUsedForAc";
import CommentCountActions from "./CommentCountActions";
import DataTableRowActions from "./DataTableRowActions";
import EditableCell from "./EditableCell";
import StyledLink from "./StyledLink";
import { Button } from "./ui/Button";

function minNumberFilter(
  row: Row<ExistingThread>,
  columnId: string,
  filterValue: number,
) {
  const value = Number(row.getValue(columnId));
  return value >= filterValue;
}

export const threadsCols = (
  showActions: boolean,
): ColumnDef<ExistingThread>[] => [
  {
    meta: {
      showColumn: true,
    },
    accessorKey: "date",
    cell: ({ row }) => (
      <div className="text-muted-foreground whitespace-nowrap">
        {formatThreadDate(row.getValue("date"))}
      </div>
    ),
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto flex items-center gap-1.5 p-0 text-[13px] font-medium"
        >
          Date
          <ArrowUpDown className="h-3.5 w-3.5" />
        </Button>
      );
    },
    filterFn: (row, columnId, filterValue) => {
      // Returns all rows if no date range is selected
      if (!filterValue?.from && !filterValue?.to) return true;

      const rowDate = startOfDay(new Date(row.getValue(columnId)));

      // Check if the row date is before the start of the range
      if (filterValue.from && rowDate < startOfDay(filterValue.from)) {
        return false;
      }

      // Check if the row date is after the end of the range
      if (filterValue.to && rowDate > startOfDay(filterValue.to)) {
        return false;
      }

      return true;
    },
  },
  {
    meta: {
      showColumn: true,
    },
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("type")}</div>
    ),
  },
  {
    meta: {
      showColumn: true,
    },
    accessorKey: "blurb",
    header: "Blurb",
    cell: ({ row }) => {
      return (
        <EditableCell
          row={row}
          field="blurb"
          isEditable={showActions}
          className="whitespace-pre-wrap break-words text-sm text-left"
        >
          {row.getValue("blurb")}
        </EditableCell>
      );
    },
  },
  {
    meta: {
      name: "Characters",
      showColumn: true,
    },
    accessorKey: "threadPartner",
    header: "Characters",
    cell: ({ row }) => {
      return (
        <EditableCell row={row} field="threadPartner" isEditable={showActions}>
          {row.getValue("threadPartner")}
        </EditableCell>
      );
    },
  },
  {
    meta: {
      name: "# Comments",
      showColumn: showActions,
    },
    accessorKey: "commentCount",
    header: "Comments",
    cell: ({ row }) => {
      return <CommentCountActions row={row} />;
    },
    filterFn: minNumberFilter,
  },
  {
    meta: {
      name: "Used for AC",
      showColumn: showActions,
    },
    accessorKey: "usedForAc",
    header: "AC",
    cell: ({ row }) => {
      return <CheckboxUsedForAc row={row} />;
    },
  },
  {
    meta: {
      name: "Link",
      showColumn: true,
    },
    accessorKey: "URL",
    header: "Link",
    cell: ({ row }) => {
      const thread = row.original;
      return (
        <div>
          {thread.url && (
            <StyledLink type="new-window" href={thread.url}>
              Open<span className="sr-only"> thread (opens in a new tab)</span>
            </StyledLink>
          )}
        </div>
      );
    },
  },
  {
    // Never in the Columns menu: hiding it would hide Edit and Delete.
    // DataTable shows it on your own pages only
    meta: {
      showColumn: false,
    },
    id: "actions",
    cell: ({ row }) => {
      const thread = row.original;
      return (
        <div className="text-right">
          <DataTableRowActions thread={thread} />
        </div>
      );
    },
  },
  {
    accessorKey: "totalCommentCount",
    filterFn: minNumberFilter,
  },
];
