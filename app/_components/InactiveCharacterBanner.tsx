"use client";

import { Archive } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToggleCharacterActive } from "../_hooks/characters/useToggleCharacterActive";
import { ExistingCharacter } from "../_schemas/Character";
import { Button } from "./ui/Button";

export default function InactiveCharacterBanner({
  character,
}: {
  character: ExistingCharacter;
}) {
  const { refresh } = useRouter();
  // The management page gets its character from the server, so refresh to drop the banner
  const { toggleCharacterActive, isToggling } =
    useToggleCharacterActive(refresh);

  return (
    <div
      role="status"
      className="flex flex-col xs:flex-row items-center gap-3 w-full p-4 border rounded bg-muted/70 text-sm"
    >
      <Archive className="h-5 w-5 shrink-0" aria-hidden="true" />
      <p className="flex-1">
        <span className="font-semibold">
          {character.characterName} is archived.
        </span>{" "}
        Their threads can still be edited.
      </p>
      <Button
        size="sm"
        variant="outline"
        disabled={isToggling}
        onClick={() =>
          toggleCharacterActive({
            characterId: character.id,
            isActive: true,
          })
        }
      >
        Restore
      </Button>
    </div>
  );
}
