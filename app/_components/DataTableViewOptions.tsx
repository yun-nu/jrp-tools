import { Table } from "@tanstack/react-table";
import "@tanstack/table-core";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useEffect } from "react";
import useLocalStorage from "../_hooks/useLocalStorage";
import { ExistingThread } from "../_schemas/Thread";
import { Button } from "./ui/Button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu";

type DataTableViewOptionsProps = {
  table: Table<ExistingThread>;
  // Your own pages and public pages show different columns, so each keeps
  // its own choices (one list used to be shared, which could hide columns
  // on your own page after hiding some on a public one)
  storageKey: string;
};

// The old shared list of visible columns, from before the split
const LEGACY_STORAGE_KEY = "selectedColumns";

type CustomColumnMeta = {
  name?: string;
  showColumn?: boolean;
};

// Local augmentation for custom column meta
declare module "@tanstack/table-core" {
  interface ColumnMeta<
    TData extends import("@tanstack/table-core").RowData,
    TValue
  > extends CustomColumnMeta {}
}

export default function DataTableViewOptions({
  table,
  storageKey,
}: DataTableViewOptionsProps) {
  const tableColumns = table
    .getAllColumns()
    .filter((column) => column.columnDef.meta?.showColumn);

  // Saves the columns you hid, not the ones you kept: a column missing from
  // the list (e.g. one this page didn't have before) stays visible
  const [hiddenColumns, setHiddenColumns] = useLocalStorage<string[]>(
    storageKey,
    []
  );

  useEffect(() => {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  }, []);

  useEffect(() => {
    tableColumns.forEach((column) => {
      column.toggleVisibility(!hiddenColumns.includes(column.id));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hiddenColumns]);

  return (
    <div className="flex gap-2 sm:gap-4 items-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            <SlidersHorizontal />
            Columns
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {tableColumns.map((column) => {
            return (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="capitalize"
                checked={!hiddenColumns.includes(column.id)}
                onCheckedChange={(checked) =>
                  setHiddenColumns(
                    checked
                      ? hiddenColumns.filter((id) => id !== column.id)
                      : [...hiddenColumns, column.id]
                  )
                }
              >
                {column.columnDef.meta?.name ?? column.id}
              </DropdownMenuCheckboxItem>
            );
          })}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setHiddenColumns([])}
          >
            <RotateCcw /> Show all columns
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
