"use client";

import { Dispatch, SetStateAction } from "react";
import { useDeleteCharacter } from "../_hooks/characters/useDeleteCharacter";
import { useToggleCharacterActive } from "../_hooks/characters/useToggleCharacterActive";
import { ExistingCharacter } from "../_schemas/Character";
import { isCharacterActive } from "../_utils/character-list";
import { cn } from "../_utils/cn-utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/AlertDialog";
import { buttonVariants } from "./ui/Button";

type Props = {
  character: ExistingCharacter;
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
};

export default function DeleteCharacter({
  character,
  isOpen,
  setIsOpen,
}: Props) {
  const { id: characterId, characterName } = character;
  const { mutate: deleteCharacter } = useDeleteCharacter();
  const { toggleCharacterActive } = useToggleCharacterActive();
  const isActive = isCharacterActive(character);

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogContent className="sm:max-w-[425px]">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {characterName}</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete the character {characterName}? Once
            deleted, a character cannot be restored!
            {isActive &&
              " To keep their threads, you can archive them instead."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>

          {isActive && (
            <AlertDialogAction
              type="button"
              onClick={() =>
                toggleCharacterActive({ characterId, isActive: false })
              }
              className={cn(
                buttonVariants({ variant: "outline" }),
                "text-foreground"
              )}
            >
              Archive instead
            </AlertDialogAction>
          )}

          <AlertDialogAction
            type="button"
            onClick={() => deleteCharacter({ characterId })}
            className="bg-destructive hover:bg-destructive/80 text-destructive-foreground"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
