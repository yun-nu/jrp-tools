import { ReactNode } from "react";
import { ExistingCharacter } from "../_schemas/Character";
import { ExistingThread } from "../_schemas/Thread";
import { countsTowardAc, getAcProgress } from "../_utils/activity-check";
import { cn } from "../_utils/cn-utils";

type CharacterStatsProps = {
  character: ExistingCharacter;
  threads: ExistingThread[];
};

// Summary tiles for the management page: what you open the tracker to check
export default function CharacterStats({
  character,
  threads,
}: CharacterStatsProps) {
  const { acLength } = character;

  const countByStatus = (status: ExistingThread["status"]) =>
    threads.filter((thread) => thread.status === status).length;

  // OOC threads don't track comments
  const trackedThreads = threads.filter((thread) => thread.status !== "ooc");
  const commentsThisMonth = trackedThreads.reduce(
    (sum, thread) => sum + thread.commentCount,
    0,
  );
  const threadsWithComments = trackedThreads.filter(
    (thread) => thread.commentCount > 0,
  ).length;
  const {
    comments: acComments,
    isMet: isAcMet,
    minThreads,
    maxThreads,
  } = getAcProgress(
    trackedThreads.filter(countsTowardAc).map((thread) => thread.commentCount),
    character
  );

  return (
    <section
      aria-label="Summary"
      className="grid gap-3 w-full grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))]"
    >
      <StatTile label="Ongoing threads" value={countByStatus("ongoing")} />
      <StatTile
        label="Comments this month"
        value={commentsThisMonth}
        detail={`across ${threadsWithComments} thread${
          threadsWithComments === 1 ? "" : "s"
        }`}
      />
      {/* Only for characters with an AC length set */}
      {acLength && (
        <ActivityCheckTile
          acLength={acLength}
          comments={acComments}
          minThreads={minThreads}
          maxThreads={maxThreads}
          isMet={isAcMet}
        />
      )}
    </section>
  );
}

function StatTile({
  label,
  value,
  detail,
}: {
  label: string;
  value: ReactNode;
  detail?: string;
}) {
  return (
    <div className="flex flex-col gap-1 p-4 border rounded-md bg-card">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-2xl font-semibold">{value}</span>
      {detail && (
        <span className="text-xs text-muted-foreground">{detail}</span>
      )}
    </div>
  );
}

// Turns green once the best group of threads reaches the AC length
function ActivityCheckTile({
  acLength,
  comments,
  minThreads,
  maxThreads,
  isMet,
}: {
  acLength: number;
  comments: number;
  minThreads: number;
  maxThreads: number;
  isMet: boolean;
}) {
  const threadRange =
    minThreads === maxThreads ? `${minThreads}` : `${minThreads}–${maxThreads}`;

  return (
    <div
      className={cn(
        "flex flex-col gap-1 p-4 border rounded-md",
        isMet
          ? "border-green-700/40 bg-green-700/10 text-green-800 dark:text-green-300"
          : "bg-card",
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className={cn("text-sm", !isMet && "text-muted-foreground")}>
          Activity check
        </span>
        <span className={cn("text-xs", !isMet && "text-muted-foreground")}>
          {threadRange} thread{maxThreads === 1 ? "" : "s"}
        </span>
      </div>
      <span className="text-2xl font-semibold">
        {comments}{" "}
        <span className="text-base font-medium">of {acLength} comments</span>
      </span>
      {isMet && <span className="sr-only">Activity check met</span>}
    </div>
  );
}
