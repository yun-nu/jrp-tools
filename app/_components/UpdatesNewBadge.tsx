"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { isNewerUpdate, useLastSeenUpdate } from "../_hooks/useLastSeenUpdate";
import { cn } from "../_utils/cn-utils";

// What the user had seen before opening the page, so updates stay marked
// "New" for this visit even though opening the page marks them seen
const PreviouslySeenContext = createContext<string | null | undefined>(
  undefined
);

export function UpdatesSeenTracker({
  latest,
  children,
}: {
  latest?: string;
  children: ReactNode;
}) {
  const { lastSeen, markSeen } = useLastSeenUpdate();
  const [previouslySeen, setPreviouslySeen] = useState<string | null>();

  useEffect(() => {
    if (lastSeen === undefined || previouslySeen !== undefined) return;
    setPreviouslySeen(lastSeen);
    if (latest) markSeen(latest);
  }, [lastSeen, previouslySeen, latest, markSeen]);

  return (
    <PreviouslySeenContext.Provider value={previouslySeen}>
      {children}
    </PreviouslySeenContext.Provider>
  );
}

// On the Updates page: marks updates you hadn't seen before this visit.
// First-time visitors only get it on the latest one
export function UpdateNewBadge({
  number,
  isLatest,
}: {
  number: string;
  isLatest: boolean;
}) {
  const previouslySeen = useContext(PreviouslySeenContext);

  if (previouslySeen === undefined) return null;
  if (previouslySeen === null ? !isLatest : !isNewerUpdate(number, previouslySeen))
    return null;

  return <NewPill />;
}

export function NewPill({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-green-700 px-2 py-0.5 text-[11px] font-semibold leading-none text-white",
        className
      )}
    >
      New
    </span>
  );
}
