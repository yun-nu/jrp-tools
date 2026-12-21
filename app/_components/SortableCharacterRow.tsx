"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import Image from "next/image";
import { ExistingCharacter } from "../_schemas/Character";
import { cn } from "../_utils/cn-utils";
import { Button } from "./ui/Button";

type SortableCharacterRowProps = {
  character: ExistingCharacter;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
};

export default function SortableCharacterRow({
  character,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
}: SortableCharacterRowProps) {
  const { id, characterName, displayName, icon } = character;
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-3 p-2 pr-3 border rounded-md bg-card",
        isDragging && "relative z-10 shadow-lg ring-1 ring-ring"
      )}
    >
      {/* Only the handle starts a drag, so the arrow buttons stay clickable */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag ${characterName}`}
        className="p-2 rounded cursor-grab active:cursor-grabbing touch-none text-muted-foreground hover:text-foreground"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      {icon && (
        <Image
          width={36}
          height={36}
          src={icon}
          alt=""
          className="rounded max-w-[36px] max-h-[36px] border border-muted-foreground"
        />
      )}

      <div className="flex-1 min-w-0">
        <p className="font-semibold truncate">{characterName}</p>
        <p className="text-sm text-muted-foreground truncate">@ {displayName}</p>
      </div>

      <Button
        variant="outline"
        size="icon"
        title="Move up"
        aria-label={`Move ${characterName} up`}
        disabled={isFirst}
        onClick={onMoveUp}
      >
        <ArrowUp />
      </Button>
      <Button
        variant="outline"
        size="icon"
        title="Move down"
        aria-label={`Move ${characterName} down`}
        disabled={isLast}
        onClick={onMoveDown}
      >
        <ArrowDown />
      </Button>
    </li>
  );
}
