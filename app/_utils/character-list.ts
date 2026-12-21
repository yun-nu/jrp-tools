import { ExistingCharacter } from "../_schemas/Character";

export const CHARACTER_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "all", label: "All" },
] as const;

export type CharacterStatusFilter =
  (typeof CHARACTER_STATUS_OPTIONS)[number]["value"];

// Rows created before the isActive column existed may hold null: treat them as active
export const isCharacterActive = (character: ExistingCharacter) =>
  character.isActive !== false;

export function filterCharactersByStatus(
  characters: ExistingCharacter[],
  status: CharacterStatusFilter
) {
  if (status === "all") return characters;

  return characters.filter(
    (character) => isCharacterActive(character) === (status === "active")
  );
}

export function countCharactersByStatus(
  characters: ExistingCharacter[]
): Record<CharacterStatusFilter, number> {
  const active = characters.filter(isCharacterActive).length;

  return {
    active,
    inactive: characters.length - active,
    all: characters.length,
  };
}

// The list follows the user's own order (Reorder). Characters missing from the
// saved order (e.g. added since) go first, newest first, so a new character
// shows up at the top of the list
export function orderCharacters(
  characters: ExistingCharacter[],
  customOrder: ExistingCharacter["id"][] = []
) {
  const position = new Map(customOrder.map((id, index) => [id, index]));

  // Copy first: sorting in place would mutate the React Query cache
  return [...characters].sort(
    (a, b) =>
      (position.get(a.id) ?? -1) - (position.get(b.id) ?? -1) ||
      b.id - a.id
  );
}

// Saves a reordered group (e.g. only the inactive characters) into the full
// order: the group's characters swap places among themselves, and everyone
// else keeps the slot they had
export function mergeCharacterOrder(
  characters: ExistingCharacter[],
  reorderedIds: ExistingCharacter["id"][],
  previousOrder: ExistingCharacter["id"][]
) {
  const reordered = new Set(reorderedIds);
  const queue = [...reorderedIds];

  return orderCharacters(characters, previousOrder).map(({ id }) =>
    reordered.has(id) ? (queue.shift() as ExistingCharacter["id"]) : id
  );
}

// Matches every word against the name, display name and game
export function searchCharacters(
  characters: ExistingCharacter[],
  query: string
) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return characters;

  return characters.filter((character) => {
    const text = [
      character.characterName,
      character.displayName,
      character.gameName,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return terms.every((term) => text.includes(term));
  });
}

export const isCharacterStatusFilter = (
  value: unknown
): value is CharacterStatusFilter =>
  CHARACTER_STATUS_OPTIONS.some((option) => option.value === value);
