"use client";

import {
  Archive,
  ArchiveRestore,
  Edit,
  Globe,
  MoreHorizontal,
  Trash,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToggleCharacterActive } from "../_hooks/characters/useToggleCharacterActive";
import { ExistingCharacter } from "../_schemas/Character";
import { isCharacterActive } from "../_utils/character-list";
import CharacterDialog from "./CharacterDialog";
import DeleteCharacter from "./DeleteCharacter";
import { Button } from "./ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu";

export default function CharacterActionsMenu({
  character,
}: {
  character: ExistingCharacter;
}) {
  const { id: characterId, characterName, displayName, isPublic } = character;
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const { toggleCharacterActive, isToggling } = useToggleCharacterActive();
  const isActive = isCharacterActive(character);

  return (
    <>
      <CharacterDialog
        isControlled
        mode="edit"
        character={character}
        isOpen={isEditOpen}
        setIsOpen={setIsEditOpen}
      />

      <DeleteCharacter
        character={character}
        isOpen={isDeleteOpen}
        setIsOpen={setIsDeleteOpen}
      />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {/* z-10 keeps the menu clickable above the card's stretched link */}
          <Button variant="ghost" className="relative z-10 h-8 w-8 p-0">
            <span className="sr-only">Actions for {characterName}</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
            <Edit /> Edit character
          </DropdownMenuItem>

          <DropdownMenuItem
            disabled={isToggling}
            onClick={() =>
              toggleCharacterActive({ characterId, isActive: !isActive })
            }
          >
            {isActive ? (
              <>
                <Archive /> Archive character
              </>
            ) : (
              <>
                <ArchiveRestore /> Restore to active
              </>
            )}
          </DropdownMenuItem>

          {isPublic && (
            <DropdownMenuItem asChild>
              <Link
                href={`/characters/${displayName}`}
                target="_blank"
                prefetch={false}
              >
                <Globe /> View public page
              </Link>
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-red-500"
            onClick={() => setIsDeleteOpen(true)}
          >
            <Trash /> Delete character
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
