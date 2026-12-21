"use client";

import { Row } from "@tanstack/react-table";
import { LinkIcon } from "lucide-react";
import { ExistingThread } from "../_schemas/Thread";
import { formatThreadDate } from "../_utils/util-functions";
import CheckboxUsedForAc from "./CheckboxUsedForAc";
import CommentCountActions from "./CommentCountActions";
import DataTableRowActions from "./DataTableRowActions";
import StyledLink from "./StyledLink";

type ThreadCardProps = {
  row: Row<ExistingThread>;
  showActions: boolean;
  tracksComments: boolean;
};

// Phone layout for one thread: replaces the sideways-scrolling table row
export default function ThreadCard({
  row,
  showActions,
  tracksComments,
}: ThreadCardProps) {
  const { id, date, type, blurb, threadPartner, url } = row.original;

  return (
    <li className="flex flex-col gap-2 p-4 border rounded-lg bg-card">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>
          {formatThreadDate(date)}
          {type && ` · ${type}`}
        </span>
        <div className="flex items-center gap-1 ml-auto">
          {url && (
            <StyledLink href={url} className="p-2">
              <LinkIcon className="h-4 w-4" />
              <span className="sr-only">Open thread</span>
            </StyledLink>
          )}
          {showActions && <DataTableRowActions thread={row.original} />}
        </div>
      </div>

      {blurb && <p className="whitespace-pre-wrap break-words">{blurb}</p>}

      {threadPartner && (
        <p className="text-sm text-muted-foreground">with {threadPartner}</p>
      )}

      {showActions && tracksComments && (
        <div className="flex items-center gap-4 pt-1">
          <CommentCountActions row={row} size="touch" />
          <label
            htmlFor={`used-for-ac-${id}`}
            className="flex items-center gap-2 ml-auto text-sm"
          >
            <CheckboxUsedForAc row={row} id={`used-for-ac-${id}`} />
            Used for AC
          </label>
        </div>
      )}
    </li>
  );
}
