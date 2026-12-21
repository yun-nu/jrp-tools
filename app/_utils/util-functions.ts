import { format } from "date-fns";
import { ExistingThread } from "../_schemas/Thread";

// "Dec 17" for this year, "Dec 17 2025" otherwise
export function formatThreadDate(date: unknown) {
  const parsed = new Date(date as string | Date);
  // Read the year from the stored string, as before, so time zones can't shift it
  const year =
    typeof date === "string" ? date.slice(0, 4) : String(parsed.getFullYear());
  const isCurrentYear = year === String(new Date().getFullYear());

  return format(parsed, isCurrentYear ? "MMM dd" : "MMM dd yyyy");
}

/**
 * The best group of threads for an activity check: the fewest threads
 * (between minItems and maxItems) whose comments add up to at least target,
 * then the lowest total, then the oldest (or newest) threads.
 *
 * Only groups of the smallest workable size are searched, busiest threads
 * first, so whole branches that can no longer reach the target are skipped.
 * That keeps it fast enough to search every thread on a tab.
 */
export function findBestAcThreadSubset(
  threads: ExistingThread[],
  target: number,
  minItems: number,
  maxItems: number,
  tiebreaker: "oldest" | "newest" = "oldest"
): ExistingThread[] | null {
  const sorted = [...threads].sort((a, b) => b.commentCount - a.commentCount);

  // prefix[i] = comments in the i busiest threads
  const prefix = [0];
  sorted.forEach((thread, i) => prefix.push(prefix[i] + thread.commentCount));

  // Fewest threads first: the smallest size whose busiest threads reach the target
  const largestSize = Math.min(maxItems, sorted.length);
  let size = 0;
  for (let k = Math.max(minItems, 1); k <= largestSize; k++) {
    if (prefix[k] >= target) {
      size = k;
      break;
    }
  }
  if (!size) return null;

  // Keep only the best group so far: lowest total, then the tiebreak used by
  // pickBestThreadSubsetByFewestItemsAndCommentSum (by each group's oldest date)
  let best: ExistingThread[] | null = null;
  let bestTotal = Infinity;
  let bestDate: Date | null = null;

  function consider(group: ExistingThread[], total: number) {
    const date = oldestDate(group);
    const isBetter =
      total < bestTotal ||
      (total === bestTotal &&
        bestDate !== null &&
        (tiebreaker === "oldest" ? date < bestDate : date > bestDate));
    if (!isBetter) return;
    best = [...group];
    bestTotal = total;
    bestDate = date;
  }

  function search(start: number, path: ExistingThread[], total: number) {
    const remaining = size - path.length;

    if (remaining === 1) {
      // Last pick: the threads that still reach the target come first (busiest
      // first), so the cheapest ones are the end of that run
      const needed = target - total;
      let last = start - 1;
      while (last + 1 < sorted.length && sorted[last + 1].commentCount >= needed)
        last++;
      if (last < start) return;

      const lowest = sorted[last].commentCount;
      for (let i = last; i >= start && sorted[i].commentCount === lowest; i--) {
        path.push(sorted[i]);
        consider(path, total + lowest);
        path.pop();
      }
      return;
    }

    for (let i = start; i <= sorted.length - remaining; i++) {
      // The next `remaining` threads are the busiest still available, so if
      // even they can't reach the target, no later choice can either
      if (total + prefix[i + remaining] - prefix[i] < target) break;

      path.push(sorted[i]);
      search(i + 1, path, total + sorted[i].commentCount);
      path.pop();
    }
  }

  search(0, [], 0);
  return best;
}

export function pickBestThreadSubsetByFewestItemsAndCommentSum(
  subsets: ExistingThread[][],
  tiebreaker: "oldest" | "newest" = "oldest"
): ExistingThread[] | null {
  if (subsets.length === 0) return null;

  const minLength = Math.min(...subsets.map((s) => s.length));
  const smallestSubsets = subsets.filter((s) => s.length === minLength);

  const minSum = Math.min(...smallestSubsets.map(sumCommentCount));
  const bestSumSubsets = smallestSubsets.filter(
    (s) => sumCommentCount(s) === minSum
  );

  // Tiebreaker:
  return bestSumSubsets.reduce((a, b) => {
    const dateA = oldestDate(a);
    const dateB = oldestDate(b);
    return tiebreaker === "oldest"
      ? dateA < dateB
        ? a
        : b
      : dateA > dateB
      ? a
      : b;
  });
}

function sumCommentCount(threads: ExistingThread[]): number {
  return threads.reduce((sum, t) => sum + t.commentCount, 0);
}

function oldestDate(threads: ExistingThread[]): Date {
  return threads.reduce(
    (oldest, t) => (t.date < oldest ? t.date : oldest),
    threads[0]?.date ?? new Date()
  );
}

// Up to two initials, e.g. for a character without an icon
export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("");
}

// Journal sites whose addresses carry the username (DW, LJ, IJ: same pattern)
const JOURNAL_SITES = ["dreamwidth.org", "livejournal.com", "insanejournal.com"];
// Subdomains that are part of the site, not a journal
const SITE_SUBDOMAINS = new Set(["www", "users", "community", "syndicated", "m"]);

/**
 * The journal username in a Dreamwidth, LiveJournal or InsaneJournal link, or
 * null for other links. Usernames use "_", which these sites show as "-" in
 * subdomains (and they can't contain "-"), so it's turned back:
 *   https://my-blorbo.dreamwidth.org/123.html     -> my_blorbo
 *   https://www.dreamwidth.org/~my_blorbo         -> my_blorbo
 *   https://users.dreamwidth.org/my_blorbo/       -> my_blorbo
 *   https://www.dreamwidth.org/profile?user=my_blorbo -> my_blorbo
 */
export function parseJournalName(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  const site = JOURNAL_SITES.find(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
  if (!site) return null;

  const subdomain = host === site ? "" : host.slice(0, -site.length - 1);
  const [firstSegment = "", secondSegment = ""] = url.pathname
    .split("/")
    .filter(Boolean);

  let name: string | null = null;
  if (subdomain && !SITE_SUBDOMAINS.has(subdomain)) {
    name = subdomain;
  } else if (firstSegment.startsWith("~")) {
    name = firstSegment.slice(1);
  } else if (subdomain === "users" || subdomain === "community") {
    name = firstSegment;
  } else if (url.searchParams.get("user")) {
    name = url.searchParams.get("user");
  } else if (firstSegment === "users" || firstSegment === "community") {
    name = secondSegment;
  }

  name = name?.replace(/-/g, "_").toLowerCase() ?? null;
  return name && /^[a-z0-9_]+$/.test(name) ? name : null;
}
