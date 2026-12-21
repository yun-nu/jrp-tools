import { format, parseISO } from "date-fns";
import { ChevronRight } from "lucide-react";
import Markdown, { Components } from "react-markdown";
import { ChangeType, Update } from "../_lib/updates";
import { cn } from "../_utils/cn-utils";
import StyledLink from "./StyledLink";
import { UpdateNewBadge, UpdatesSeenTracker } from "./UpdatesNewBadge";

const TAGS: Record<ChangeType, { label: string; className: string }> = {
  new: {
    label: "New",
    className: "bg-green-700/15 text-green-800 dark:text-green-300",
  },
  changed: {
    label: "Changed",
    className: "bg-blue-700/15 text-blue-800 dark:text-blue-300",
  },
  fixed: {
    label: "Fixed",
    className: "bg-amber-600/15 text-amber-800 dark:text-amber-300",
  },
};

// Plain Markdown from content/updates, styled to match the app
const markdownComponents: Components = {
  p: ({ children }) => <p className="leading-relaxed">{children}</p>,
  ul: ({ children }) => (
    <ul className="list-disc pl-5 space-y-1.5 leading-relaxed">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-5 space-y-1.5 leading-relaxed">
      {children}
    </ol>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  a: ({ href, children }) => (
    <StyledLink href={href ?? "#"}>{children}</StyledLink>
  ),
};

// Inline text only (no paragraphs), for one-line changes
const inlineComponents: Components = {
  ...markdownComponents,
  p: ({ children }) => <>{children}</>,
};

function formatDate(date: string) {
  try {
    return format(parseISO(date), "MMM d, yyyy");
  } catch {
    return date;
  }
}

export default function Updates({ updates }: { updates: Update[] }) {
  return (
    <section className="flex flex-col gap-8 w-full max-w-[760px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Updates</h1>
        <p className="text-sm text-muted-foreground">
          Follow{" "}
          <StyledLink href="https://www.plurk.com/jrp_tools">
            JRP Tools on Plurk
          </StyledLink>{" "}
          to get notified of new updates, or check back here for the latest
          changes.
        </p>
      </div>

      <UpdatesSeenTracker latest={updates[0]?.number}>
        <div className="flex flex-col gap-3">
          {updates.map((update, index) => (
            <UpdateEntry
              key={update.number}
              update={update}
              isLatest={index === 0}
            />
          ))}
        </div>
      </UpdatesSeenTracker>
    </section>
  );
}

// The latest update starts open; older ones collapse to date and title
function UpdateEntry({
  update,
  isLatest,
}: {
  update: Update;
  isLatest: boolean;
}) {
  const { number, date, title, summary, changes, notes, sections } = update;

  return (
    <details
      open={isLatest}
      className="group rounded-lg border bg-card text-card-foreground"
    >
      <summary className="flex items-start gap-3 sm:gap-4 p-4 sm:px-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-lg hover:bg-muted/40 group-open:hover:bg-transparent">
        <time
          dateTime={date}
          className="w-24 shrink-0 pt-0.5 text-sm text-muted-foreground"
        >
          {formatDate(date)}
        </time>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold leading-snug">
            #{number} · {title}{" "}
            <UpdateNewBadge number={number} isLatest={isLatest} />
          </h2>
          {summary && (
            <p className="mt-0.5 text-sm text-muted-foreground">{summary}</p>
          )}
        </div>
        <ChevronRight
          aria-hidden="true"
          className="h-4 w-4 mt-1 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
        />
      </summary>

      <div className="flex flex-col gap-4 px-4 pb-5 sm:pl-[136px] sm:pr-5 text-sm">
        {changes.length > 0 && (
          <ul className="flex flex-col gap-2">
            {changes.map(({ type, text }, i) => (
              <li key={i} className="flex items-baseline gap-3">
                <span
                  className={cn(
                    "w-[68px] shrink-0 rounded-full py-0.5 text-center text-[11px] font-semibold",
                    TAGS[type].className,
                  )}
                >
                  {TAGS[type].label}
                </span>
                <span className="leading-relaxed">
                  <Markdown components={inlineComponents}>{text}</Markdown>
                </span>
              </li>
            ))}
          </ul>
        )}

        {notes && (
          <div className="flex flex-col gap-3 text-muted-foreground">
            <Markdown components={markdownComponents}>{notes}</Markdown>
          </div>
        )}

        {sections.map(({ heading, body }) => (
          <details key={heading} className="group/more">
            <summary className="w-fit cursor-pointer font-medium list-none [&::-webkit-details-marker]:hidden flex items-center gap-1.5 hover:underline underline-offset-4">
              <ChevronRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform group-open/more:rotate-90"
              />
              {heading}
            </summary>
            <div className="flex flex-col gap-3 pt-3 pl-5 text-muted-foreground">
              <Markdown components={markdownComponents}>{body}</Markdown>
            </div>
          </details>
        ))}
      </div>
    </details>
  );
}
