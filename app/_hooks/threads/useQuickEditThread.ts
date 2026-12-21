import { editThread as apiEditThread } from "@/app/_lib/service-threads";
import { ExistingThread } from "@/app/_schemas/Thread";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toDate } from "date-fns";
import { toast } from "../useToast";

export type QuickEditField = "type" | "blurb" | "threadPartner";

type QuickEdit = {
  thread: ExistingThread;
  field: QuickEditField;
  value: string;
};

/**
 * Saves one text field from the table (double-click to edit). The table shows
 * the new value straight away and rolls back if saving fails. Quiet on
 * success: no toast for every small edit.
 */
export function useQuickEditThread() {
  const queryClient = useQueryClient();

  const { mutate: quickEditThread, isPending } = useMutation({
    mutationFn: ({ thread, field, value }: QuickEdit) =>
      apiEditThread({
        ...thread,
        // The cache may hold the date as a string; the schema wants a Date
        date: toDate(thread.date),
        [field]: value,
      }),

    onMutate: async ({ thread, field, value }) => {
      const queryKey = ["threads", thread.characterId];
      await queryClient.cancelQueries({ queryKey });

      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (threads: unknown) =>
        Array.isArray(threads)
          ? threads.map((t: ExistingThread) =>
              t.id === thread.id ? { ...t, [field]: value } : t
            )
          : threads
      );

      return { queryKey, previous };
    },

    onError: (err, _edit, context) => {
      if (context) queryClient.setQueryData(context.queryKey, context.previous);
      toast({
        description: err.message,
        variant: "destructive",
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
  });

  return { quickEditThread, isPending };
}
