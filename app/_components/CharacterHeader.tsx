"use client";

import Image from "next/image";
import Link from "next/link";
import { getInitials } from "../_utils/util-functions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaUserEdit } from "react-icons/fa";
import { FaAt } from "react-icons/fa6";
import { LuGoal } from "react-icons/lu";
import { MdPublic } from "react-icons/md";
import { RiHomeHeartLine } from "react-icons/ri";
import { Character } from "../_schemas/Character";
import CharacterDialog from "./CharacterDialog";
import StyledLink from "./StyledLink";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

// One compact strip in place of the old collapsible info card
export default function CharacterHeader({
  character,
  isPublicPage = false,
  canEdit = false,
}: {
  character: Character;
  isPublicPage?: boolean;
  canEdit?: boolean;
}) {
  const { replace, refresh } = useRouter();
  const [isEditOpen, setIsEditOpen] = useState(false);

  if (!character) return null;

  const {
    displayName,
    characterName,
    blurb,
    acLink,
    gameName,
    journalName,
    journalLink,
    isPublic,
    isActive,
    icon,
  } = character;

  return (
    <header className="flex flex-col gap-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {icon ? (
          <Image
            src={icon}
            width={64}
            height={64}
            className="rounded max-w-16 max-h-16 border border-muted-foreground"
            alt="Character icon"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid place-items-center size-16 shrink-0 rounded border bg-muted text-xl font-semibold text-muted-foreground uppercase"
          >
            {getInitials(characterName)}
          </span>
        )}

        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight break-words">
              {characterName}
            </h1>
            {!isPublicPage && (
              <>
                <Badge variant={isPublic ? "default" : "secondary"}>
                  {isPublic ? "Public" : "Private"}
                </Badge>
                {isActive === false && (
                  <Badge variant={"outline"}>Inactive</Badge>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span>@ {displayName}</span>
            {gameName && (
              <span className="flex items-center gap-1.5">
                <RiHomeHeartLine /> {gameName}
              </span>
            )}
            {journalLink && (
              <StyledLink href={journalLink} className="gap-1.5">
                <FaAt /> {journalName || "Journal"}
              </StyledLink>
            )}
            {!isPublicPage && acLink && (
              <StyledLink href={acLink} className="gap-1.5">
                <LuGoal /> AC page
              </StyledLink>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          {isPublic && !isPublicPage && (
            <Button asChild variant="outline" className="flex-1 sm:flex-none">
              <Link
                href={`/characters/${displayName}`}
                target="_blank"
                prefetch={false}
              >
                <MdPublic /> View public page
              </Link>
            </Button>
          )}
          {canEdit && (
            <Button
              variant="outline"
              className="flex-1 sm:flex-none"
              onClick={() => setIsEditOpen(true)}
            >
              <FaUserEdit /> Edit character
            </Button>
          )}
        </div>
      </div>

      {canEdit && (
        <CharacterDialog
          isControlled
          mode="edit"
          character={character}
          isOpen={isEditOpen}
          setIsOpen={setIsEditOpen}
          onEdited={(edited) =>
            // This page's URL is the display name, so follow it when it changes
            edited.displayName !== displayName
              ? replace(`/account/characters/${edited.displayName}`)
              : refresh()
          }
        />
      )}

      {blurb && <CharacterBlurb blurb={blurb} />}
    </header>
  );
}

function CharacterBlurb({ blurb }: { blurb: string }) {
  const [expanded, setExpanded] = useState(false);
  // Only offer the toggle when the blurb is likely to be clamped
  const isLong = blurb.length > 180 || blurb.split("\n").length > 2;

  return (
    <div className="flex flex-col items-start gap-1 text-sm">
      <p
        className={`whitespace-pre-wrap max-w-prose ${
          expanded || !isLong ? "" : "line-clamp-2"
        }`}
      >
        {blurb}
      </p>
      {isLong && (
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0 text-muted-foreground"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : "Show more"}
        </Button>
      )}
    </div>
  );
}
