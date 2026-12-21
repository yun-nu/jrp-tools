import { ToastAction } from "@/app/_components/ui/Toast";
import { setCharacterActive } from "@/app/_lib/service-characters";
import { ExistingCharacter } from "@/app/_schemas/Character";
import { RequestSuccess } from "@/app/_utils/return";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "../useToast";

type ToggleCharacterActiveArgs = {
  characterId: ExistingCharacter["id"];
  isActive: ExistingCharacter["isActive"];
};

export function useToggleCharacterActive(onSuccess?: () => void) {
  const queryClient = useQueryClient();

  const { mutate: toggleCharacterActive, isPending: isToggling } = useMutation({
    mutationFn: ({ characterId, isActive }: ToggleCharacterActiveArgs) =>
      setCharacterActive(characterId, isActive),

    onSuccess: (result, { characterId, isActive }) => {
      if (RequestSuccess(result)) {
        toast({
          description: result.success,
          variant: "success",
          // Archiving is reversible, so offer Undo instead of a confirmation dialog
          action: isActive ? undefined : (
            <ToastAction
              altText="Undo archiving"
              onClick={() =>
                toggleCharacterActive({ characterId, isActive: true })
              }
            >
              Undo
            </ToastAction>
          ),
        });

        queryClient.invalidateQueries({
          queryKey: ["characters"],
        });

        onSuccess?.();
      }
    },

    onError: (err) => {
      toast({
        description: err.message,
        variant: "destructive",
      });
    },
  });

  return { toggleCharacterActive, isToggling };
}
