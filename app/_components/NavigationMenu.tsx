import Link from "next/link";
import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { NavLink } from "../_lib/navigation";
import { useAuth } from "../_providers/AuthProvider";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "./ui/Sidebar";
import { Skeleton } from "./ui/Skeleton";

interface NavigationMenuProps {
  links: NavLink[];
  className?: string;
  // Extra content per link, keyed by url (e.g. a "New" badge on Updates)
  badges?: Partial<Record<string, ReactNode>>;
}

export function NavigationMenu({
  links,
  className,
  badges,
}: NavigationMenuProps) {
  const { setOpenMobile } = useSidebar();
  const { isLoading } = useAuth();
  const pathname = usePathname();

  return (
    <SidebarMenu className={className}>
      {links.map((item) => (
        <SidebarMenuItem key={item.title}>
          {isLoading ? (
            <Skeleton key={item.title} className="h-10 w-[160px]" />
          ) : (
            <SidebarMenuButton
              asChild
              isActive={pathname === item.url}
              tooltip={item.title}
              onClick={() => setOpenMobile(false)}
            >
              <Link href={item.url} prefetch={false}>
                <item.icon />
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>
          )}
          {!isLoading && badges?.[item.url]}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
