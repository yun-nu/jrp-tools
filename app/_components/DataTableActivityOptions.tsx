"use client";

import { Table } from "@tanstack/react-table";
import { AcThreadFinder } from "../_hooks/threads/useAcThreadFinder";
import { ExistingThread } from "../_schemas/Thread";
import DataTableCommentsFilter from "./DataTableCommentsFilter";
import DataTableThreadsCalendarFilter from "./DataTableThreadsCalendarFilter";
import HighlighterOptions from "./HighlighterOptions";

type DataTableActivityProps = {
  table: Table<ExistingThread>;
  isFindingAc: boolean;
  setIsFindingAc: (newValue: boolean) => void;
  acFinder: AcThreadFinder;
};

// Filter chips under the toolbar: dates, comment minimums and the AC thread finder
export default function DataTableActivityOptions({
  table,
  isFindingAc,
  setIsFindingAc,
  acFinder,
}: DataTableActivityProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DataTableThreadsCalendarFilter table={table} />
      <DataTableCommentsFilter table={table} />

      {acFinder.acLength ? (
        <HighlighterOptions
          finder={acFinder}
          isActive={isFindingAc}
          setIsActive={setIsFindingAc}
        />
      ) : null}
    </div>
  );
}
