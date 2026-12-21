"use client";

import { ChevronsUpDown, LifeBuoy } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoSettingsOutline } from "react-icons/io5";
import { PiSignOutBold } from "react-icons/pi";
import { useSignOut } from "../_hooks/auth/useSignOut";
import { useAuth } from "../_providers/AuthProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "./ui/Sidebar";

// Account menu at the foot of the sidebar. The button just says "Account":
// the sidebar is too narrow for a whole email, so that goes at the top of the menu
export default function SidebarUserMenu() {
  const { push } = useRouter();
  const { setOpenMobile, screenSize } = useSidebar();
  const { user } = useAuth();
  const { mutate: signOut, isPending } = useSignOut(push, setOpenMobile);

  if (!user?.email) return null;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              variant="outline"
              className="data-[state=open]:bg-sidebar-accent"
            >
              <span
                aria-hidden="true"
                className="grid place-items-center size-8 shrink-0 rounded-full bg-primary text-primary-foreground text-sm font-semibold uppercase"
              >
                {user.email.charAt(0)}
              </span>
              <span className="flex-1 truncate font-medium">Account</span>
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={screenSize === "mobile" ? "top" : "right"}
            align="end"
            className="min-w-56"
          >
            <DropdownMenuLabel className="font-normal text-xs text-muted-foreground">
              Signed in as
              <span className="block text-sm text-foreground break-all">
                {user.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild onClick={() => setOpenMobile(false)}>
              <Link href="/account/settings" prefetch={false}>
                <IoSettingsOutline /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild onClick={() => setOpenMobile(false)}>
              <Link href="/account/settings#help" prefetch={false}>
                <LifeBuoy /> Help &amp; feedback
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-red-500"
              disabled={isPending}
              onClick={() => signOut()}
            >
              <PiSignOutBold /> {isPending ? "Signing out" : "Sign out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
