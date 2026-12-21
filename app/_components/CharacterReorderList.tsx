"use client";

import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useMemo, useState } from "react";
import { ExistingCharacter } from "../_schemas/Character";
import SortableCharacterRow from "./SortableCharacterRow";
import { Button } from "./ui/Button";

type CharacterReorderListProps = {
  characters: ExistingCharacter[];
  // e.g. "active characters"; used in the heading and the list's label
  groupLabel: string;
  note?: string;
  onSave: (ids: ExistingCharacter["id"][]) => void;
  onCancel: () => void;
};

export default function CharacterReorderList({
  characters,
  groupLabel,
  note,
  onSave,
  onCancel,
}: CharacterReorderListProps) {
  const [ids, setIds] = useState(() => characters.map(({ id }) => id));

  const charactersById = useMemo(
    () => new Map(characters.map((character) => [character.id, character])),
    [characters],
  );

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const move = (from: number, to: number) =>
    setIds((current) => arrayMove(current, from, to));

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;

    setIds((current) =>
      arrayMove(
        current,
        current.indexOf(Number(active.id)),
        current.indexOf(Number(over.id)),
      ),
    );
  };

  return (
    <section className="flex flex-col gap-6 w-full">
      <div className="flex flex-col xs:flex-row gap-4 xs:items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Reorder {groupLabel}</h2>
          <p className="text-sm text-muted-foreground">
            Drag the handle or use the arrows. Nothing is saved until you press
            Save.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={() => onSave(ids)}>Save</Button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ol
            aria-label={groupLabel}
            className="flex flex-col gap-2  max-w-[600px]"
          >
            {ids.map((id, index) => {
              const character = charactersById.get(id);
              if (!character) return null;

              return (
                <SortableCharacterRow
                  key={id}
                  character={character}
                  isFirst={index === 0}
                  isLast={index === ids.length - 1}
                  onMoveUp={() => move(index, index - 1)}
                  onMoveDown={() => move(index, index + 1)}
                />
              );
            })}
          </ol>
        </SortableContext>
      </DndContext>

      {note && <p className="text-sm text-muted-foreground">{note}</p>}
    </section>
  );
}
