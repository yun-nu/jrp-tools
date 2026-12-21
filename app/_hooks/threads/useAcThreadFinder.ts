import { useCharacter } from "../../_providers/CharacterProvider";
import { ExistingThread } from "../../_schemas/Thread";
import { findBestAcThreadSubset } from "../../_utils/util-functions";
import { isWithinInterval, startOfMonth, subMonths } from "date-fns";
import { useMemo, useState } from "react";
import useLocalStorage from "../useLocalStorage";

export type AcSubsetMode = "oldest" | "newest" | "acLength";

const SUBSET_MODES: AcSubsetMode[] = ["oldest", "newest", "acLength"];

/**
 * Searches every thread on a tab for ones that can still be used for this
 * month's AC: skips threads already used for AC and threads started before the
 * chosen month range. Unlike the AC summary box, this is a search, not a status.
 *
 * Must only be used in components rendered on the client, as useLocalStorage
 * reads localStorage on its first render.
 */
export function useAcThreadFinder(threads: ExistingThread[], isActive: boolean) {
  const { acLength, minThreadsAc, maxThreadsAc } = useCharacter();

  const [storedMode, setSubsetMode] = useLocalStorage<AcSubsetMode>(
    "subsetMode",
    "oldest"
  );
  // Guard against stale or hand-edited localStorage values
  const subsetMode = SUBSET_MODES.includes(storedMode) ? storedMode : "oldest";

  // 0 = threads started this month; n = this month plus the n before it
  const [months, setMonths] = useState(0);

  const minThreads = minThreadsAc ?? 1;
  const maxThreads = maxThreadsAc ?? 1;

  const foundThreads = useMemo(() => {
    if (!isActive || acLength == null) return [];

    const now = new Date();
    const candidates = threads.filter(
      (thread) =>
        !thread.usedForAc &&
        isWithinInterval(new Date(thread.date), {
          start: startOfMonth(subMonths(now, months)),
          end: now,
        })
    );

    if (subsetMode === "acLength")
      return candidates.filter((thread) => thread.commentCount >= acLength);

    return (
      findBestAcThreadSubset(
        candidates,
        acLength,
        minThreads,
        maxThreads,
        subsetMode
      ) ?? []
    );
  }, [threads, isActive, acLength, subsetMode, months, minThreads, maxThreads]);

  return {
    foundThreads,
    subsetMode,
    setSubsetMode,
    months,
    setMonths,
    acLength,
    minThreads,
    maxThreads,
  };
}

export type AcThreadFinder = ReturnType<typeof useAcThreadFinder>;
