import { updateCommentCounts } from "@/app/_lib/service-threads";
import { ExistingThread } from "@/app/_schemas/Thread";
import { RequestSuccess } from "@/app/_utils/return";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "../useToast";

export function useUpdateCommentCounts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      threadId,
      commentCount,
      totalCommentCount,
    }: Pick<ExistingThread, "commentCount" | "totalCommentCount"> & {
      threadId: ExistingThread["id"];
    }) => updateCommentCounts(threadId, commentCount, totalCommentCount),
    onSuccess: (result) => {
      if (RequestSuccess(result)) {
        toast({ description: result.success, variant: "success" });
        queryClient.invalidateQueries({ queryKey: ["threads"] });
      }
    },
    onError: (err) => {
      toast({ description: err.message, variant: "destructive" });
    },
  });
}
