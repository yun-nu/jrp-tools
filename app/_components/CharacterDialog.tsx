"use client";

import { Dispatch, SetStateAction, useState } from "react";
import { FaUserEdit, FaUserPlus } from "react-icons/fa";
import { useScreenSize } from "../_hooks/useScreenSize";
import { useAuth } from "../_providers/AuthProvider";
import { Character, ExistingCharacter } from "../_schemas/Character";
import { CharacterForm } from "./CharacterForm";
import { DesktopDialog, MobileDrawer } from "./ResponsiveDialog";
import { Button } from "./ui/Button";

interface CharacterDialogBaseProps {
  mode: "add" | "edit";
}

interface ControlledDialogProps extends CharacterDialogBaseProps {
  isControlled: true;
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
}

interface UncontrolledDialogProps extends CharacterDialogBaseProps {
  isControlled?: false;
  isOpen?: never;
  setIsOpen?: never;
}

interface AddCharacterDialogProps extends CharacterDialogBaseProps {
  mode: "add";
  character?: never;
  // "card" renders a dashed tile that sits at the end of the character grid
  triggerVariant?: "button" | "card";
}

interface EditCharacterDialogProps extends CharacterDialogBaseProps {
  mode: "edit";
  character: Character;
  triggerVariant?: never;
  // e.g. to move to the new URL when the display name changes
  onEdited?: (character: ExistingCharacter) => void;
}

type CharacterDialogProps =
  | (ControlledDialogProps &
      (AddCharacterDialogProps | EditCharacterDialogProps))
  | (UncontrolledDialogProps &
      (AddCharacterDialogProps | EditCharacterDialogProps));

export default function CharacterDialog(props: CharacterDialogProps) {
  const {
    character,
    mode = character ? "edit" : "add",
    isControlled,
    triggerVariant = "button",
  } = props;
  const { characterName } = character || {};
  const { user } = useAuth();

  const [internalOpen, setInternalOpen] = useState(false);

  const isOpen = isControlled ? props.isOpen : internalOpen;
  const setIsOpen = isControlled ? props.setIsOpen : setInternalOpen;

  const screenSize = useScreenSize();

  if (!user) return;

  const dialogContent = {
    add: {
      title: "New character",
      description: "Only the name and display name are required.",
      trigger:
        triggerVariant === "card" ? (
          <button
            type="button"
            className="flex flex-col items-center justify-center gap-2 w-full min-h-[210px] xs:min-h-[236px] rounded-lg border-2 border-dashed text-muted-foreground hover:text-foreground hover:border-muted-foreground hover:bg-muted/40 transition-colors"
          >
            <FaUserPlus className="h-6 w-6" />
            <span className="font-semibold">Add a character</span>
          </button>
        ) : (
          <Button>
            <FaUserPlus />
            Add new character
          </Button>
        ),
    },
    edit: {
      title: `Edit ${characterName}`,
      description: undefined,
      trigger: (
        <Button variant="outline" size="icon" title="Edit character">
          <FaUserEdit />
        </Button>
      ),
    },
  };

  const currentContent = dialogContent[mode];

  const DialogComponent =
    screenSize === "mobile" ? MobileDrawer : DesktopDialog;

  return (
    <DialogComponent
      open={isOpen}
      onOpenChange={setIsOpen}
      title={currentContent.title}
      description={currentContent.description}
      size="form"
      // Controlled dialogs are opened from elsewhere (e.g. a menu), so they have no trigger
      trigger={isControlled ? undefined : currentContent.trigger}
    >
      <CharacterForm
        character={character}
        setOpen={setIsOpen}
        onEdited={"onEdited" in props ? props.onEdited : undefined}
      />
    </DialogComponent>
  );
}
