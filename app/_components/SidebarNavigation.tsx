"use client";

import Link from "next/link";
import { commonLinks } from "../_lib/navigation";
import { useAuth } from "../_providers/AuthProvider";
import { NavigationMenu } from "./NavigationMenu";
import SidebarCharacters from "./SidebarCharacters";
import SidebarUserMenu from "./SidebarUserMenu";
import UpdatesSidebarBadge from "./UpdatesSidebarBadge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
} from "./ui/Sidebar";

// latestUpdate comes from the server (the layout reads content/updates)
export function SidebarNavigation({ latestUpdate }: { latestUpdate?: string }) {
  const { user } = useAuth();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <Link
          href="/"
          prefetch={false}
          className="px-2 py-1 font-semibold truncate group-data-[collapsible=icon]:hidden"
        >
          JRP Tools
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {user && (
          <SidebarGroup>
            <SidebarGroupLabel>My Characters</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarCharacters />
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup>
          <SidebarGroupLabel>App</SidebarGroupLabel>
          <SidebarGroupContent>
            <NavigationMenu
              links={commonLinks}
              badges={{
                "/updates": <UpdatesSidebarBadge latest={latestUpdate} />,
              }}
            />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {user && (
        <SidebarFooter>
          <SidebarUserMenu />
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
