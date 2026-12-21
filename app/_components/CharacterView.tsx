"use client";

import { useThreads } from "../_hooks/threads/useThreads";
import { CharacterProvider } from "../_providers/CharacterProvider";
import { ExistingCharacter } from "../_schemas/Character";
import { isCharacterActive } from "../_utils/character-list";
import CharacterHeader from "./CharacterHeader";
import CharacterStats from "./CharacterStats";
import InactiveCharacterBanner from "./InactiveCharacterBanner";
import LoadingDots from "./LoadingDots";
import MessageBox from "./MessageBox";
import ThreadTabs from "./ThreadTabs";

interface CharacterViewProps {
  character: ExistingCharacter;
  isPublicPage?: boolean;
  showTableActions?: boolean;
}

export default function CharacterView({
  character,
  isPublicPage = false,
  showTableActions = false,
}: CharacterViewProps) {
  const { threads, isLoading, error } = useThreads(character.id);

  if (isLoading) return <LoadingDots text="Loading threads" />;
  if (error || !threads || !Array.isArray(threads))
    return <MessageBox>{error?.message}</MessageBox>;

  return (
    <section className="w-full max-w-[1080px] flex flex-col gap-6">
      {/* Public pages of archived characters stay visible without the banner */}
      {!isPublicPage && !isCharacterActive(character) && (
        <InactiveCharacterBanner character={character} />
      )}

      <CharacterHeader
        character={character}
        isPublicPage={isPublicPage}
        canEdit={showTableActions}
      />

      {showTableActions && (
        <CharacterStats character={character} threads={threads} />
      )}

      <CharacterProvider
        character={character}
        isPublicPage={isPublicPage}
        showTableActions={showTableActions}
      >
        <ThreadTabs threads={threads} showTableActions={showTableActions} />
      </CharacterProvider>
    </section>
  );
}
