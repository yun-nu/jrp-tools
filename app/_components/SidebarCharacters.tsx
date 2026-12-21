"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiUserList } from "react-icons/pi";
import { useCharacterOrder } from "../_hooks/characters/useCharacterOrder";
import { useCharacters } from "../_hooks/characters/useCharacters";
import { useAuth } from "../_providers/AuthProvider";
import { ExistingCharacter } from "../_schemas/Character";
import { filterCharactersByStatus, orderCharacters } from "../_utils/character-list";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  useSidebar,
} from "./ui/Sidebar";

// Active characters, one click away from any page
export default function SidebarCharacters() {
  const { user } = useAuth();
  const { characters, isLoading } = useCharacters(user?.id ?? "");

  if (isLoading)
    return (
      <SidebarMenu>
        {Array.from({ length: 3 }, (_, i) => (
          <SidebarMenuItem key={i}>
            <SidebarMenuSkeleton showIcon />
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    );

  return (
    <CharacterLinks
      characters={Array.isArray(characters) ? characters : []}
    />
  );
}

// Rendered once characters have loaded
function CharacterLinks({ characters }: { characters: ExistingCharacter[] }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const { characterOrder } = useCharacterOrder(characters);

  const activeCharacters = orderCharacters(
    filterCharactersByStatus(characters, "active"),
    characterOrder
  );

  return (
    <SidebarMenu>
      {activeCharacters.map(({ id, displayName, characterName, icon }) => {
        const href = `/account/characters/${displayName}`;

        return (
          <SidebarMenuItem key={id}>
            <SidebarMenuButton
              asChild
              isActive={pathname === href}
              tooltip={characterName}
              onClick={() => setOpenMobile(false)}
            >
              <Link href={href} prefetch={false}>
                {icon ? (
                  <Image
                    src={icon}
                    width={16}
                    height={16}
                    alt=""
                    className="rounded-sm max-w-4 max-h-4"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid place-items-center size-4 shrink-0 rounded-sm bg-sidebar-accent text-[10px] font-semibold"
                  >
                    {characterName.charAt(0)}
                  </span>
                )}
                <span className="truncate">{characterName}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}

      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          isActive={pathname === "/account/characters"}
          tooltip="All characters"
          onClick={() => setOpenMobile(false)}
        >
          <Link href="/account/characters" prefetch={false}>
            <PiUserList />
            <span>All characters</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
