"use client";

import { Row } from "@tanstack/react-table";
import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { useUpdateCommentCounts } from "../_hooks/threads/useUpdateCommentCounts";
import { useUpdateCurrentCommentCount } from "../_hooks/threads/useUpdateCurrentCommentCount";
import { useUpdateTotalCommentCount } from "../_hooks/threads/useUpdateTotalCommentCount";
import { ExistingThread } from "../_schemas/Thread";
import { cn } from "../_utils/cn-utils";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Label } from "./ui/Label";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover";

// Wait for a pause in −/+ clicks before saving, so five quick clicks make one request
const STEPPER_SAVE_DELAY = 600;

type Counts = { current: number; total: number };

// −/+ steps this month's comments (the total moves along with it). The count
// opens a popup to type exact numbers; "of N" opens it at the total
export default function CommentCountActions({
  row,
  size = "compact",
}: {
  row: Row<ExistingThread>;
  // "touch" gives 44px buttons for the phone cards
  size?: "compact" | "touch";
}) {
  const savedCurrent = Number(row.getValue("commentCount") ?? 0);
  const savedTotal = Number(row.getValue("totalCommentCount") ?? 0);

  // Shown until the saved counts catch up, so the numbers don't jump back
  // while a save is on its way
  const [pending, setPending] = useState<Counts | null>(null);
  const shown = pending ?? { current: savedCurrent, total: savedTotal };

  const [open, setOpen] = useState(false);
  const [focusField, setFocusField] = useState<keyof Counts>("current");
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const stepperSave = useRef<(() => void) | null>(null);

  const { mutate: updateCurrent } = useUpdateCurrentCommentCount();
  const { mutate: updateTotal } = useUpdateTotalCommentCount();
  const { mutate: updateBoth } = useUpdateCommentCounts();

  const clearPending = { onError: () => setPending(null) };

  // Once the refetched counts match what was saved, show them again
  useEffect(() => {
    if (
      pending &&
      !stepperSave.current &&
      pending.current === savedCurrent &&
      pending.total === savedTotal
    )
      setPending(null);
  }, [pending, savedCurrent, savedTotal]);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const flushStepperSave = () => {
    clearTimeout(saveTimer.current);
    stepperSave.current?.();
  };

  const step = (delta: 1 | -1) => {
    const next = Math.max(0, shown.current + delta);
    if (next === shown.current) return;

    // The total moves by the same amount
    setPending({ current: next, total: shown.total + (next - shown.current) });

    clearTimeout(saveTimer.current);
    stepperSave.current = () => {
      stepperSave.current = null;
      if (next === savedCurrent) return setPending(null);
      // The update_comment_counts function moves the stored total too
      updateCurrent(
        { threadId: row.original.id, updatedCount: next },
        clearPending
      );
    };
    saveTimer.current = setTimeout(flushStepperSave, STEPPER_SAVE_DELAY);
  };

  const openAt = (field: keyof Counts) => {
    // Save any −/+ clicks first, so Cancel can't undo them
    flushStepperSave();
    setFocusField(field);
    setOpen(true);
  };

  const save = (next: Counts) => {
    setOpen(false);
    const currentChanged = next.current !== shown.current;
    const totalFollowed =
      next.total === shown.total + (next.current - shown.current);

    if (!currentChanged && next.total === shown.total) return;
    setPending(next);
    const threadId = row.original.id;

    if (currentChanged && totalFollowed)
      updateCurrent({ threadId, updatedCount: next.current }, clearPending);
    else if (!currentChanged)
      updateTotal({ threadId, updatedCount: next.total }, clearPending);
    else
      updateBoth(
        {
          threadId,
          commentCount: next.current,
          totalCommentCount: next.total,
        },
        clearPending
      );
  };

  const isTouch = size === "touch";
  const stepButtonClass = isTouch ? "h-11 w-11 text-lg" : "h-7 w-7 text-base";

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          className={stepButtonClass}
          aria-label="One fewer comment"
          disabled={shown.current === 0}
          onClick={() => step(-1)}
        >
          −
        </Button>

        <Popover
          open={open}
          // Closing any way but Save (Esc, clicking outside) cancels
          onOpenChange={(isOpen) => (isOpen ? openAt("current") : setOpen(false))}
        >
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                "px-1 font-semibold tabular-nums",
                isTouch ? "h-11 min-w-12 text-lg" : "h-7 min-w-8"
              )}
              title="Edit comment counts"
              aria-label={`${shown.current} comments this month, ${shown.total} in total. Edit comment counts`}
            >
              {shown.current}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-64"
            // Focus goes to the field that was clicked, inside the form
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <CountsForm
              initial={shown}
              focusField={focusField}
              onSave={save}
              onCancel={() => setOpen(false)}
            />
          </PopoverContent>
        </Popover>

        <Button
          variant="outline"
          size="icon"
          className={stepButtonClass}
          aria-label="One more comment"
          onClick={() => step(1)}
        >
          +
        </Button>
      </div>
      <button
        type="button"
        onClick={() => openAt("total")}
        className="text-xs text-muted-foreground tabular-nums hover:text-foreground hover:underline underline-offset-4"
        title="Edit the total"
      >
        of {shown.total}
      </button>
    </div>
  );
}

// Typed numbers: the total follows this month until it's typed in itself
function CountsForm({
  initial,
  focusField,
  onSave,
  onCancel,
}: {
  initial: Counts;
  focusField: keyof Counts;
  onSave: (counts: Counts) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const [current, setCurrent] = useState(String(initial.current));
  const [total, setTotal] = useState(String(initial.total));
  const [isTotalTyped, setIsTotalTyped] = useState(false);
  const inputRefs = {
    current: useRef<HTMLInputElement>(null),
    total: useRef<HTMLInputElement>(null),
  };

  useEffect(() => {
    // Selected, so typing replaces the number
    inputRefs[focusField].current?.select();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toDigits = (value: string) => value.replace(/\D/g, "").slice(0, 6);

  const changeCurrent = (value: string) => {
    const digits = toDigits(value);
    setCurrent(digits);
    if (!isTotalTyped && digits !== "") {
      const moved = initial.total + (Number(digits) - initial.current);
      setTotal(String(Math.max(Number(digits), moved)));
    }
  };

  const currentNumber = Number(current);
  const totalNumber = Number(total);
  const error =
    current === "" || total === ""
      ? "Enter a number in both boxes."
      : totalNumber < currentNumber
        ? "The total can't be less than this month."
        : null;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (error) return;
    onSave({ current: currentNumber, total: totalNumber });
  };

  const inputClass = "h-9 w-20 text-right text-sm md:text-sm tabular-nums";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <p className="text-sm font-semibold">Comment counts</p>

      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={`${id}-current`}>This month</Label>
        <Input
          ref={inputRefs.current}
          id={`${id}-current`}
          inputMode="numeric"
          autoComplete="off"
          value={current}
          onChange={(e) => changeCurrent(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor={`${id}-total`}>Total</Label>
          <Input
            ref={inputRefs.total}
            id={`${id}-total`}
            inputMode="numeric"
            autoComplete="off"
            value={total}
            onChange={(e) => {
              setTotal(toDigits(e.target.value));
              setIsTotalTyped(true);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-hint`}
            className={cn(inputClass, error && "border-destructive")}
          />
        </div>
        <p
          id={`${id}-hint`}
          className={cn(
            "min-h-4 text-xs text-right",
            error ? "font-medium text-destructive" : "text-muted-foreground"
          )}
        >
          {error ?? (isTotalTyped ? null : "Moves with this month")}
        </p>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={Boolean(error)}>
          Save
        </Button>
      </div>
    </form>
  );
}
