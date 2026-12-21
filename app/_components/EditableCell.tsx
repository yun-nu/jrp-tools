"use client";

import { Row } from "@tanstack/react-table";
import { KeyboardEvent, ReactNode, useRef, useState } from "react";
import {
  QuickEditField,
  useQuickEditThread,
} from "../_hooks/threads/useQuickEditThread";
import { ExistingThread, existingThreadSchema } from "../_schemas/Thread";
import { cn } from "../_utils/cn-utils";
import { FORM_BLURB_MAX_LENGTH } from "../_utils/consts";
import { Input } from "./ui/Input";
import { Textarea } from "./ui/Textarea";

const LABELS: Record<QuickEditField, string> = {
  type: "Type",
  blurb: "Blurb",
  threadPartner: "Characters",
};

type EditableCellProps = {
  row: Row<ExistingThread>;
  field: QuickEditField;
  // Text cells read-only (e.g. on public pages)
  isEditable: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * A table cell you can edit in place: double-click it (or focus it and press
 * Enter). Enter or clicking away saves, Esc cancels. In the blurb,
 * Shift+Enter adds a new line.
 */
export default function EditableCell({
  row,
  field,
  isEditable,
  className,
  children,
}: EditableCellProps) {
  const value = String(row.original[field] ?? "");
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  // Set once the edit is saved or cancelled: the field's blur (Esc, or the
  // input disappearing after Enter) must not save a second time
  const isClosed = useRef(false);
  const { quickEditThread } = useQuickEditThread();

  if (!isEditable) return <div className={className}>{children}</div>;

  const label = LABELS[field];
  const isMultiline = field === "blurb";

  const startEditing = () => {
    // A double-click also selects a word; drop that selection
    window.getSelection()?.removeAllRanges();
    setDraft(value);
    setError(null);
    isClosed.current = false;
    setIsEditing(true);
  };

  const save = () => {
    if (isClosed.current) return;

    const next = isMultiline ? draft.trimEnd() : draft.trim();
    if (next === value) {
      isClosed.current = true;
      setIsEditing(false);
      return;
    }

    // Same rules as the thread form
    const result = existingThreadSchema.shape[field].safeParse(next);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid value");
      return;
    }

    isClosed.current = true;
    quickEditThread({ thread: row.original, field, value: next });
    setIsEditing(false);
  };

  const cancel = () => {
    isClosed.current = true;
    setIsEditing(false);
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    } else if (e.key === "Enter" && !(isMultiline && e.shiftKey)) {
      e.preventDefault();
      save();
    }
  };

  if (isEditing) {
    const sharedProps = {
      autoFocus: true,
      value: draft,
      "aria-label": label,
      "aria-invalid": Boolean(error),
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        setDraft(e.target.value);
        setError(null);
      },
      onKeyDown: handleKeyDown,
      onBlur: save,
      onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        e.target.select(),
    };

    return (
      <div className="flex flex-col gap-1 -my-1">
        {isMultiline ? (
          <Textarea
            {...sharedProps}
            rows={Math.min(8, Math.max(3, draft.split("\n").length + 1))}
            className={cn(
              "min-h-0 text-sm px-2 py-1 resize-y",
              error && "border-destructive",
            )}
          />
        ) : (
          <Input
            {...sharedProps}
            className={cn("h-8 text-sm px-2", error && "border-destructive")}
          />
        )}
        <div className="flex justify-between gap-2 text-xs text-muted-foreground">
          <span className={cn(error && "text-destructive font-medium")}>
            {error ??
              (isMultiline
                ? "Enter · Esc · Shift+Enter adds a new line"
                : "Enter · Esc")}
          </span>
          {isMultiline && (
            <span className="tabular-nums">
              {draft.length}/{FORM_BLURB_MAX_LENGTH}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      title="Double-click to edit"
      aria-label={`${label}: ${value || "empty"}. Press Enter to edit`}
      onDoubleClick={startEditing}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === "F2") {
          e.preventDefault();
          startEditing();
        }
      }}
      className={cn(
        // Bleeds into the cell padding so the hover area hugs the text
        "-mx-1.5 -my-0.5 px-1.5 py-0.5 min-h-7 rounded cursor-text transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {children}
    </div>
  );
}
