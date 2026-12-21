"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "lastSeenUpdate";
// Lets the sidebar badge clear as soon as the Updates page marks an update seen
const SEEN_EVENT = "jrp:last-seen-update";

/**
 * The number of the newest update this browser has seen on the Updates page.
 * undefined until read (localStorage isn't available while server rendering),
 * null if the user has never opened Updates.
 */
export function useLastSeenUpdate() {
  const [lastSeen, setLastSeen] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const read = () => setLastSeen(localStorage.getItem(STORAGE_KEY));
    read();

    window.addEventListener(SEEN_EVENT, read);
    // Other tabs
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(SEEN_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);

  const markSeen = useCallback((number: string) => {
    localStorage.setItem(STORAGE_KEY, number);
    window.dispatchEvent(new Event(SEEN_EVENT));
  }, []);

  return { lastSeen, markSeen };
}

export const isNewerUpdate = (number: string, lastSeen: string | null) =>
  lastSeen === null || Number(number) > Number(lastSeen);
