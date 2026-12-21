"use client";

import { ReactNode, useState } from "react";
import { useCharacterOrder } from "../_hooks/characters/useCharacterOrder";
import { useCharacters } from "../_hooks/characters/useCharacters";
import { useThreadCounts } from "../_hooks/threads/useThreadCounts";
import useLocalStorage from "../_hooks/useLocalStorage";
import { useAuth } from "../_providers/AuthProvider";
import { EMPTY_THREAD_COUNTS } from "../_lib/service-threads";
import { ExistingCharacter } from "../_schemas/Character";
import {
  CharacterStatusFilter,
  countCharactersByStatus,
  filterCharactersByStatus,
  isCharacterStatusFilter,
  mergeCharacterOrder,
  orderCharacters,
  searchCharacters,
} from "../_utils/character-list";
import CharacterDialog from "./CharacterDialog";
import { CharacterListCard } from "./CharacterListCard";
import CharacterListToolbar from "./CharacterListToolbar";
import CharacterReorderList from "./CharacterReorderList";
import LoadingCards from "./LoadingCards";
import MessageBox from "./MessageBox";

export default function CharacterList() {
  const { user, isLoading: userLoading } = useAuth();

  const {
    characters,
    error,
    isLoading: charactersLoading,
  } = useCharacters(user?.id ?? "");

  if (charactersLoading || userLoading) return <LoadingCards />;

  if (!user) return;

  if (!Array.isArray(characters) || error)
    return <MessageBox>{error?.message}</MessageBox>;

  if (!characters.length)
    return (
      <CharacterGrid>
        <CharacterDialog mode="add" triggerVariant="card" />
      </CharacterGrid>
    );

  return <CharacterListContent characters={characters} />;
}

const REORDER_LABELS: Record<CharacterStatusFilter, string> = {
  active: "active characters",
  inactive: "inactive characters",
  all: "all characters",
};

const EMPTY_MESSAGES: Record<CharacterStatusFilter, string> = {
  active:
    "No active muses right now. Restore one from the Inactive tab, or add a new character.",
  inactive:
    "No inactive muses. Archived characters show up here, threads and all.",
  all: "No characters found.",
};

// Rendered only once characters have loaded on the client, since useLocalStorage
// reads localStorage on its first render
function CharacterListContent({
  characters,
}: {
  characters: ExistingCharacter[];
}) {
  const [storedStatus, setStatus] = useLocalStorage<CharacterStatusFilter>(
    "characterListStatus",
    "active",
  );

  // Guard against stale or hand-edited localStorage values
  const status = isCharacterStatusFilter(storedStatus)
    ? storedStatus
    : "active";

  const { characterOrder, saveCharacterOrder } = useCharacterOrder(characters);
  const [isReordering, setIsReordering] = useState(false);
  const [search, setSearch] = useState("");
  const { threadCounts } = useThreadCounts(characters.map(({ id }) => id));

  // Everything on the open tab, in the saved order
  const tabCharacters = orderCharacters(
    filterCharactersByStatus(characters, status),
    characterOrder,
  );

  if (isReordering)
    return (
      <CharacterReorderList
        // Reorder the whole tab, even if a search is hiding some of it
        characters={tabCharacters}
        groupLabel={REORDER_LABELS[status]}
        note={
          status === "all"
            ? undefined
            : "Characters on the other tab keep their places."
        }
        onCancel={() => setIsReordering(false)}
        onSave={(ids) => {
          saveCharacterOrder(
            mergeCharacterOrder(characters, ids, characterOrder),
          );
          setIsReordering(false);
        }}
      />
    );

  const visibleCharacters = searchCharacters(tabCharacters, search);
  const isSearching = search.trim() !== "";

  return (
    <div className="flex flex-col gap-8 w-full items-center">
      <CharacterListToolbar
        status={status}
        onStatusChange={setStatus}
        counts={countCharactersByStatus(characters)}
        search={search}
        onSearchChange={setSearch}
        onReorder={() => setIsReordering(true)}
      />

      {!visibleCharacters.length && (
        <p className="text-center text-muted-foreground">
          {isSearching
            ? `No characters match \u201c${search.trim()}\u201d.`
            : EMPTY_MESSAGES[status]}
        </p>
      )}

      {(visibleCharacters.length > 0 ||
        (status !== "inactive" && !isSearching)) && (
        <CharacterGrid>
          {visibleCharacters.map((character) => (
            <CharacterListCard
              key={character.displayName}
              character={character}
              threadCounts={
                // Characters without threads are missing from the counts
                threadCounts &&
                (threadCounts[character.id] ?? EMPTY_THREAD_COUNTS)
              }
            />
          ))}

          {status === "inactive" ? (
            <div className="flex items-center justify-center p-6 min-h-[210px] xs:min-h-[236px] rounded-lg border-2 border-dashed text-sm text-center text-muted-foreground">
              Archived muses keep all their threads. Restore one any time to
              track it again.
            </div>
          ) : (
            <CharacterDialog mode="add" triggerVariant="card" />
          )}
        </CharacterGrid>
      )}
    </div>
  );
}

// Fits as many columns as there's room for, instead of fixed-width cards
function CharacterGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid w-full gap-6 grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))]">
      {children}
    </div>
  );
}
