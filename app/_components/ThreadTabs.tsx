"use client";

import { threadsCols } from "@/app/_components/Columns";
import DataTable from "@/app/_components/DataTable";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/_components/ui/Tabs";
import { ExistingThread } from "@/app/_schemas/Thread";
import { useState } from "react";
import { useCharacter } from "../_providers/CharacterProvider";
import ThreadDialog from "./ThreadDialog";
import ThreadMenuOptions from "./ThreadMenuOptions";

type ThreadTabsProps = {
  threads: ExistingThread[];
  showTableActions: boolean;
};

const STATUS_LABELS = [
  { value: "ongoing", label: "Ongoing" },
  { value: "finished", label: "Finished" },
  { value: "dropped", label: "Dropped" },
  { value: "ooc", label: "OOC" },
] as const;

type ThreadStatusTab = (typeof STATUS_LABELS)[number]["value"];

export default function ThreadTabs({
  threads,
  showTableActions,
}: ThreadTabsProps) {
  const {
    id: characterId,
    displayName: characterDisplayName,
    acLength,
  } = useCharacter();

  const [activeTab, setActiveTab] = useState<ThreadStatusTab>("ongoing");

  const threadsByStatus = {
    ongoing: threads.filter((thread) => thread.status === "ongoing"),
    finished: threads.filter((thread) => thread.status === "finished"),
    dropped: threads.filter((thread) => thread.status === "dropped"),
    ooc: threads.filter((thread) => thread.status === "ooc"),
  };

  const columnsForTab = (tab: ThreadStatusTab) => {
    const columns = threadsCols(showTableActions);
    if (tab === "ooc") {
      return columns.filter(
        (col) =>
          "id" in col || // "actions" column uses id
          ("accessorKey" in col &&
            col.accessorKey !== "usedForAc" &&
            "accessorKey" in col &&
            col.accessorKey !== "commentCount")
      );
    }

    return columns;
  };

  const canEdit = showTableActions && Boolean(characterId);

  return (
    // Room for the fixed New thread bar on phones
    <div className={`flex flex-col w-full ${canEdit ? "pb-24 md:pb-0" : ""}`}>
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as ThreadStatusTab)}
        className="w-full"
      >
        {/* One table for every tab: its content always matches the active tab,
            so search, sorting and filters carry over when switching */}
        <TabsContent value={activeTab} className="mt-0">
          <DataTable
            columns={columnsForTab(activeTab)}
            data={threadsByStatus[activeTab]}
            showActions={showTableActions}
            acLength={acLength}
            activeTab={activeTab}
            toolbarStart={
              <TabsList className="flex justify-start w-full md:w-fit overflow-x-auto overflow-y-hidden">
                {STATUS_LABELS.map(({ value, label }) => (
                  <TabsTrigger key={value} value={value}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
            }
            toolbarEnd={
              canEdit && (
                <>
                  <ThreadMenuOptions
                    characterDisplayName={characterDisplayName}
                    ongoingThreads={threadsByStatus.ongoing}
                    finishedThreads={threadsByStatus.finished}
                    droppedThreads={threadsByStatus.dropped}
                    oocThreads={threadsByStatus.ooc}
                  />
                  <div className="hidden md:block">
                    <ThreadDialog
                      characterId={characterId}
                      mode="add"
                      triggerClassName="font-semibold"
                    />
                  </div>
                </>
              )
            }
          />
        </TabsContent>
      </Tabs>

      {canEdit && (
        <div className="fixed inset-x-0 bottom-0 z-20 p-4 border-t bg-background md:hidden">
          <ThreadDialog
            characterId={characterId}
            mode="add"
            triggerClassName="w-full h-12 font-semibold"
          />
        </div>
      )}
    </div>
  );
}
