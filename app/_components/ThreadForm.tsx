"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { toDate } from "date-fns";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAddThread } from "../_hooks/threads/useAddThread";
import { useEditThread } from "../_hooks/threads/useEditThread";
import { useThreads } from "../_hooks/threads/useThreads";
import { ExistingCharacter } from "../_schemas/Character";
import {
  ExistingThread,
  existingThreadSchema,
  isExistingThread,
  newThreadSchema,
  Thread,
} from "../_schemas/Thread";
import { cn } from "../_utils/cn-utils";
import { FORM_BLURB_MAX_LENGTH } from "../_utils/consts";
import { RequestSuccess } from "../_utils/return";
import {
  DateField,
  FormFooter,
  SegmentedField,
  TextareaField,
  TextField,
} from "./FormFields";
import { Button } from "./ui/Button";
import { Form } from "./ui/Form";

const STATUS_OPTIONS = [
  { value: "ongoing", label: "Ongoing" },
  { value: "finished", label: "Finished" },
  { value: "dropped", label: "Dropped" },
  { value: "ooc", label: "OOC" },
];

const DEFAULT_TYPES = ["Log", "Network", "Inbox", "Prompt"];
const TYPE_SUGGESTION_COUNT = 4;

type ThreadFormProps = {
  thread?: Thread;
  characterId?: ExistingCharacter["id"];
  setOpen: (open: boolean) => void;
};

export function ThreadForm({ thread, characterId, setOpen }: ThreadFormProps) {
  const { addThread, isAdding } = useAddThread(setOpen);
  const { editThread, isEditing } = useEditThread(setOpen);

  const isEditAction = isExistingThread(thread ?? ({} as Thread));
  const threadSchema = isEditAction ? existingThreadSchema : newThreadSchema;

  const form = useForm<z.infer<typeof threadSchema>>({
    resolver: zodResolver(threadSchema),
    defaultValues: thread
      ? { ...thread, date: toDate(thread.date) }
      : {
          date: new Date(),
          characterId: characterId,
          blurb: "",
          status: "ongoing",
        },
  });
  const status = form.watch("status");
  const type = form.watch("type");

  const typeSuggestions = useTypeSuggestions(
    characterId ?? thread?.characterId
  );

  const onSubmit = (keepOpen = false) => {
    const values = form.getValues();

    // Reset commentCount/totalCommentCount and usedForAc if status is changed to "ooc"
    if (values.status === "ooc") {
      values.commentCount = 0;
      values.totalCommentCount = 0;
      values.usedForAc = false;
    }

    if (isEditAction && isExistingThread(thread)) {
      editThread({ thread: values as ExistingThread });
      return;
    }

    addThread(
      { threadData: values, keepOpen },
      {
        onSuccess: (result) => {
          if (!keepOpen || !RequestSuccess(result)) return;

          // Start the next thread: keep the date and status, clear the rest
          form.reset({
            date: values.date,
            status: values.status,
            characterId: values.characterId,
            url: "",
            type: "",
            threadPartner: "",
            blurb: "",
            commentCount: undefined,
            totalCommentCount: undefined,
          });
          form.setFocus("url");
        },
      }
    );
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(() => onSubmit())}
        className="flex flex-col gap-4"
      >
        <TextField
          name="url"
          label="Thread link"
          placeholder="https://…"
          type="url"
          inputMode="url"
        />

        <div className="grid gap-4 sm:grid-cols-[170px_1fr]">
          <DateField name="date" label="Date" />
          <SegmentedField name="status" label="Status" options={STATUS_OPTIONS} />
        </div>

        <div className="flex flex-col gap-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="type" label="Type" placeholder="Log, network…" />
            <TextField
              name="threadPartner"
              label="With"
              placeholder="Thread partners"
            />
          </div>
          {/* Quick picks for Type: your most used types, then common ones */}
          <div className="flex flex-wrap gap-1.5" aria-label="Common types">
            {typeSuggestions.map((suggestion) => {
              const isSelected =
                type?.trim().toLowerCase() === suggestion.toLowerCase();
              return (
                <button
                  key={suggestion}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    form.setValue("type", suggestion, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  className={cn(
                    "px-2.5 py-0.5 rounded-full border text-xs transition-colors",
                    isSelected
                      ? "border-foreground bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground hover:border-muted-foreground"
                  )}
                >
                  {suggestion}
                </button>
              );
            })}
          </div>
        </div>

        <TextareaField
          name="blurb"
          label="Blurb"
          placeholder="What's the thread about?"
          maxLength={FORM_BLURB_MAX_LENGTH}
        />

        {/* OOC threads don't track comments */}
        {status !== "ooc" && (
          <div className="grid grid-cols-2 gap-4">
            <TextField
              name="commentCount"
              label="Comments this month"
              placeholder="0"
              type="number"
              inputMode="numeric"
            />
            <TextField
              name="totalCommentCount"
              label="Comments in total"
              placeholder="0"
              type="number"
              inputMode="numeric"
            />
          </div>
        )}

        <FormFooter>
          {!isEditAction && (
            <Button
              type="button"
              variant="outline"
              disabled={isAdding}
              onClick={form.handleSubmit(() => onSubmit(true))}
            >
              Add &amp; start another
            </Button>
          )}
          <Button type="submit" disabled={isAdding || isEditing}>
            {isEditAction ? "Save changes" : "Add thread"}
          </Button>
        </FormFooter>
      </form>
    </Form>
  );
}

// The character's most used thread types, topped up with common ones
function useTypeSuggestions(characterId?: ExistingCharacter["id"]) {
  // Already cached by the tracker page, so this doesn't refetch
  const { threads } = useThreads(characterId ?? 0);

  return useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();

    if (Array.isArray(threads))
      threads.forEach(({ type }) => {
        const label = type?.trim();
        if (!label) return;
        const key = label.toLowerCase();
        const entry = counts.get(key);
        counts.set(key, { label: entry?.label ?? label, count: (entry?.count ?? 0) + 1 });
      });

    const used = [...counts.values()]
      .sort((a, b) => b.count - a.count)
      .map(({ label }) => label);
    const fallback = DEFAULT_TYPES.filter((type) => !counts.has(type.toLowerCase()));

    return [...used, ...fallback].slice(0, TYPE_SUGGESTION_COUNT);
  }, [threads]);
}
