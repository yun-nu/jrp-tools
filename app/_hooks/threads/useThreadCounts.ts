import { getThreadCounts, ThreadCounts } from "@/app/_lib/service-threads";
import { ExistingCharacter } from "@/app/_schemas/Character";
import { useQuery } from "@tanstack/react-query";

export function useThreadCounts(characterIds: ExistingCharacter["id"][]) {
  // Sorted so the cache key doesn't change with the list's sort order
  const ids = [...characterIds].sort((a, b) => a - b);

  const { isLoading, data: threadCounts } = useQuery<ThreadCounts>({
    // Under ["threads"], so thread mutations that invalidate it refresh the counts too
    queryKey: ["threads", "counts", ids],
    queryFn: () => getThreadCounts(ids),
    enabled: ids.length > 0,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  return { isLoading, threadCounts };
}
