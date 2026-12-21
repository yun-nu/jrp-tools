import { reorderCharacters } from "@/app/_lib/service-characters";
import { useAuth } from "@/app/_providers/AuthProvider";
import { ExistingCharacter } from "@/app/_schemas/Character";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "../useToast";

/**
 * The user's custom character order, saved to their account as each
 * character's sortOrder (see reorder_characters in
 * supabase/migrations/20261220_character_sort_order.sql).
 *
 * characterOrder lists the ids that have a sortOrder, in order. Characters
 * without one (new, or never reordered) aren't in it: orderCharacters shows
 * them first, newest first.
 */
export function useCharacterOrder(characters: ExistingCharacter[]) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const queryKey = ["characters", user?.id ?? ""];

  const characterOrder = useMemo(
    () =>
      characters
        .filter((character) => character.sortOrder != null)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        .map(({ id }) => id),
    [characters]
  );

  const { mutate: saveCharacterOrder, isPending: isSaving } = useMutation({
    mutationFn: (ids: ExistingCharacter["id"][]) => reorderCharacters(ids),

    // The list and sidebar update at once; rolled back if saving fails
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);

      const position = new Map(ids.map((id, index) => [id, index + 1]));
      queryClient.setQueryData(queryKey, (current: unknown) =>
        Array.isArray(current)
          ? current.map((character: ExistingCharacter) =>
              position.has(character.id)
                ? { ...character, sortOrder: position.get(character.id) }
                : character
            )
          : current
      );

      return { previous };
    },

    onSuccess: () => {
      toast({ description: "Character order saved.", variant: "success" });
    },

    onError: (err, _ids, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
      toast({ description: err.message, variant: "destructive" });
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["characters"] });
    },
  });

  return { characterOrder, saveCharacterOrder, isSaving };
}
