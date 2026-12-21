import { ExistingCharacter } from "../_schemas/Character";
import { ExistingThread } from "../_schemas/Thread";

// Threads that count toward this month's AC: not OOC, not already used for AC
export const countsTowardAc = (
  thread: Pick<ExistingThread, "status" | "usedForAc">
) => thread.status !== "ooc" && !thread.usedForAc;

/**
 * AC progress for the summary tile and the character cards. AC length is a
 * comment total over minThreadsAc–maxThreadsAc threads; the best possible
 * group is the busiest maxThreads threads, so no subset search is needed.
 * (The AC finder on the tracker is a different, stricter search.)
 */
export function getAcProgress(
  commentCounts: number[],
  {
    acLength,
    minThreadsAc,
    maxThreadsAc,
  }: Pick<ExistingCharacter, "acLength" | "minThreadsAc" | "maxThreadsAc">
) {
  const minThreads = minThreadsAc ?? 1;
  const maxThreads = Math.max(maxThreadsAc ?? 1, minThreads);

  const busiestFirst = commentCounts
    .filter((count) => count > 0)
    .sort((a, b) => b - a);
  const comments = busiestFirst
    .slice(0, maxThreads)
    .reduce((sum, count) => sum + count, 0);

  const isMet =
    Boolean(acLength) &&
    comments >= (acLength ?? 0) &&
    busiestFirst.length >= minThreads;

  return { comments, isMet, minThreads, maxThreads };
}
