import Image from "next/image";
import Link from "next/link";
import { MdOutlineContactPage } from "react-icons/md";
import { RiHomeHeartLine } from "react-icons/ri";
import { useToggleCharacterActive } from "../_hooks/characters/useToggleCharacterActive";
import { ThreadCounts } from "../_lib/service-threads";
import { ExistingCharacter } from "../_schemas/Character";
import { getAcProgress } from "../_utils/activity-check";
import { isCharacterActive } from "../_utils/character-list";
import { cn } from "../_utils/cn-utils";
import CharacterActionsMenu from "./CharacterActionsMenu";
import StyledLink from "./StyledLink";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/Card";

export function CharacterListCard({
  character,
  threadCounts,
}: {
  character: ExistingCharacter;
  threadCounts?: ThreadCounts[ExistingCharacter["id"]];
}) {
  const {
    id: characterId,
    displayName,
    characterName,
    gameName,
    isPublic,
    journalName,
    journalLink,
    icon,
  } = character || {};
  const isActive = isCharacterActive(character);
  const { toggleCharacterActive, isToggling } = useToggleCharacterActive();

  return (
    <Card
      className={cn(
        "relative flex flex-col w-full min-h-[210px] xs:min-h-[236px] transition-colors hover:border-muted-foreground focus-within:ring-2 focus-within:ring-ring",
        !isActive && "bg-muted/40",
      )}
    >
      <CardHeader className="p-4 xs:p-6 flex flex-row gap-3 space-y-0 items-start">
        {icon && (
          <Image
            width={50}
            height={50}
            src={icon}
            alt="Icon"
            className={cn(
              "shrink-0 rounded max-w-[50px] max-h-[50px] border border-muted-foreground",
              !isActive && "grayscale opacity-70",
            )}
          />
        )}
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <CardTitle className="break-words">
            {/* Stretched link: its ::after covers the card, so the whole card opens the tracker */}
            <Link
              href={`/account/characters/${displayName}`}
              title={`${characterName}'s threads page`}
              prefetch={false}
              className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none"
            >
              {characterName}
            </Link>
          </CardTitle>
          <CardDescription className="break-words">
            @ {displayName}
          </CardDescription>
          {/* Badges sit under the name so long names get the card's full width */}
          <div className="flex flex-wrap items-center gap-1 pt-1">
            <Badge variant={isPublic ? "default" : "secondary"}>
              {isPublic ? "Public" : "Private"}
            </Badge>
            {!isActive && <Badge variant={"outline"}>Inactive</Badge>}
          </div>
        </div>
        <div className="shrink-0 -mt-1 -mr-2">
          <CharacterActionsMenu character={character} />
        </div>
      </CardHeader>

      <CardContent className="p-4 pt-0 xs:p-6 xs:pt-0 grid gap-4 flex-1">
        <div className="text-sm flex flex-col gap-2">
          {/* Same rule as the tracker header: only with a link */}
          {journalLink ? (
            <div className="flex gap-2 items-center">
              <MdOutlineContactPage /> Journal:{" "}
              <StyledLink
                href={journalLink}
                // Above the card's stretched link, so it opens the journal
                className="relative z-10"
              >
                {journalName || "Journal"}
              </StyledLink>
            </div>
          ) : null}
          {gameName ? (
            <div className="flex gap-2 items-center">
              <RiHomeHeartLine /> Played at: {gameName}
            </div>
          ) : null}
        </div>
      </CardContent>

      <CardFooter className="px-4 py-3 xs:px-6 border-t justify-between gap-4 text-sm min-h-[57px]">
        {threadCounts &&
          (isActive ? (
            <div className="w-full">
              <div className="flex flex-wrap items-baseline justify-between gap-y-2">
                <span>
                  <span className="font-semibold">{threadCounts.ongoing}</span>{" "}
                  ongoing
                </span>
                <AcProgress
                  character={character}
                  commentCounts={threadCounts.acCommentCounts}
                />
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground">
              {threadCounts.total} threads kept
            </span>
          ))}

        {!isActive && (
          <Button
            size="sm"
            variant="outline"
            className="relative z-10 ml-auto"
            disabled={isToggling}
            onClick={() =>
              toggleCharacterActive({ characterId, isActive: true })
            }
          >
            Restore
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

// This month's AC progress: same rule as the AC tile on the tracker page
function AcProgress({
  character,
  commentCounts,
}: {
  character: ExistingCharacter;
  commentCounts: number[];
}) {
  const { acLength } = character;

  if (!acLength)
    return <span className="text-muted-foreground">No AC set</span>;

  const { comments, isMet } = getAcProgress(commentCounts, character);
  const percent = Math.min(100, Math.round((comments / acLength) * 100));

  return (
    <>
      <span
        className={cn(
          "whitespace-nowrap",
          isMet
            ? "text-green-700 dark:text-green-400"
            : "text-orange-700 dark:text-orange-400",
        )}
        title="Comments this month toward the activity check"
      >
        AC {comments} of {acLength}
        <span className="sr-only"> comments{isMet ? ", met" : ""}</span>
      </span>
      {/* Sits under the counts row: the parent stacks it with order-last */}
      <span
        aria-hidden="true"
        className="order-last basis-full h-1.5 rounded-full bg-muted overflow-hidden"
      >
        <span
          className={cn(
            "block h-full rounded-full",
            isMet ? "bg-green-600" : "bg-orange-500",
          )}
          style={{ width: `${percent}%` }}
        />
      </span>
    </>
  );
}
