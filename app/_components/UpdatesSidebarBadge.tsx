"use client";

import { isNewerUpdate, useLastSeenUpdate } from "../_hooks/useLastSeenUpdate";
import { SidebarMenuBadge } from "./ui/Sidebar";

// "New" beside Updates in the sidebar until the latest update has been opened
export default function UpdatesSidebarBadge({ latest }: { latest?: string }) {
  const { lastSeen } = useLastSeenUpdate();

  if (!latest || lastSeen === undefined || !isNewerUpdate(latest, lastSeen))
    return null;

  return (
    <SidebarMenuBadge className="bg-green-700 text-white rounded-full text-[11px] font-semibold px-2 peer-hover/menu-button:text-white peer-data-[active=true]/menu-button:text-white">
      New
      <span className="sr-only"> update</span>
    </SidebarMenuBadge>
  );
}
