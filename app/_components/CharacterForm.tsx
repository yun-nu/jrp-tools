"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useAddCharacter } from "../_hooks/characters/useAddCharacter";
import { useEditCharacter } from "../_hooks/characters/useEditCharacter";
import {
  Character,
  ExistingCharacter,
  existingCharacterSchema,
  isExistingCharacter,
  NewCharacter,
  newCharacterSchema,
} from "../_schemas/Character";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import { cn } from "../_utils/cn-utils";
import { FORM_BLURB_MAX_LENGTH } from "../_utils/consts";
import { getInitials, parseJournalName } from "../_utils/util-functions";
import {
  FormFooter,
  FormSection,
  SwitchField,
  TextareaField,
  TextField,
} from "./FormFields";
import { Button } from "./ui/Button";
import { Form, FormControl, FormField } from "./ui/Form";
import { Input } from "./ui/Input";
import { Label } from "./ui/Label";
import { Switch } from "./ui/Switch";

type CharacterFormProps = {
  setOpen: (open: boolean) => void;
  character?: Character;
  onEdited?: (character: ExistingCharacter) => void;
};

export function CharacterForm({
  setOpen,
  character,
  onEdited,
}: CharacterFormProps) {
  const { addCharacter, isAdding } = useAddCharacter(setOpen);
  const { editCharacter, isEditing } = useEditCharacter(setOpen, onEdited);

  const isEditAction = isExistingCharacter(character ?? ({} as Character));
  const characterSchema = isEditAction
    ? existingCharacterSchema
    : newCharacterSchema;

  const form = useForm<Omit<NewCharacter, "userId">>({
    resolver: zodResolver(characterSchema.omit({ userId: true })),
    defaultValues: character ?? {
      blurb: "",
    },
  });

  // Activity check is opt-in: off means no AC, so hidden values never linger
  const [hasAc, setHasAc] = useState(
    Boolean(character?.acLength || character?.acLink),
  );
  // What was typed before switching it off, in case it's switched back on
  const hiddenAcValues = useRef<Partial<Record<AcFieldName, unknown>>>({});

  const toggleAc = (isOn: boolean) => {
    if (isOn) {
      AC_FIELD_NAMES.forEach((name) => {
        if (hiddenAcValues.current[name] !== undefined)
          form.setValue(name, hiddenAcValues.current[name] as never, {
            shouldValidate: true,
          });
      });
    } else {
      AC_FIELD_NAMES.forEach((name) => {
        hiddenAcValues.current[name] = form.getValues(name);
        // Cleared, so they're saved as "no AC" and can't block the form
        form.setValue(name, (name === "acLink" ? "" : null) as never, {
          shouldValidate: true,
        });
      });
    }
    setHasAc(isOn);
  };

  const onSubmit = () => {
    const values = form.getValues();
    if (isEditAction && isExistingCharacter(character))
      editCharacter({ characterData: values as ExistingCharacter });
    if (!isEditAction) addCharacter({ characterData: values });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
      >
        <FormSection>
          <div className="flex gap-4 items-center">
            <IconPreview />
            <div className="flex flex-col gap-2 flex-1 min-w-0">
              <TextField
                name="characterName"
                label="Character name"
                placeholder="Character name"
                bare
                inputClassName="text-2xl md:text-2xl font-bold"
              />
              <DisplayNameField />
            </div>
          </div>
          <JournalFields />
          <TextField
            name="icon"
            label="Icon link"
            placeholder="https://… (a square image)"
            type="url"
            inputMode="url"
          />
          <TextareaField
            name="blurb"
            label="Blurb"
            placeholder="A line about your character"
            maxLength={FORM_BLURB_MAX_LENGTH}
          />
        </FormSection>

        <FormSection>
          <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
            <TextField name="gameName" label="Game name" />
            <div className="flex items-center gap-3 sm:h-10">
              <Switch id="has-ac" checked={hasAc} onCheckedChange={toggleAc} />
              <Label htmlFor="has-ac" className="font-medium">
                Has activity checks
              </Label>
            </div>
          </div>
          {hasAc && (
            // A rule down the side ties these to the switch above
            <div className="flex flex-col gap-4 border-l-2 pl-4">
              <AcLengthSentence />
              <TextField
                name="acLink"
                label="AC page link"
                placeholder="https://…"
                type="url"
                inputMode="url"
              />
            </div>
          )}
        </FormSection>

        <FormSection>
          <SwitchField
            name="isPublic"
            label="Public page"
            description="Anyone with the link can see this character's threads."
          />
        </FormSection>

        <FormFooter>
          <Button
            type="submit"
            disabled={!form.formState.isValid || isAdding || isEditing}
          >
            {isEditAction ? "Save changes" : "Add character"}
          </Button>
        </FormFooter>
      </form>
    </Form>
  );
}

// Live preview of the icon link, or initials until there is one that loads
function IconPreview() {
  const { watch } = useFormContext();
  const icon: string = (watch("icon") ?? "").trim();
  const name: string = watch("characterName") ?? "";
  const [failedIcon, setFailedIcon] = useState<string | null>(null);

  const canShowIcon = /^https?:\/\/\S+$/.test(icon) && failedIcon !== icon;

  return (
    <div
      aria-hidden="true"
      className="relative grid place-items-center shrink-0 size-[76px] rounded-lg overflow-hidden border bg-muted text-xl font-bold text-muted-foreground"
    >
      {canShowIcon ? (
        <Image
          src={icon}
          alt=""
          fill
          sizes="76px"
          className="object-cover"
          onError={() => setFailedIcon(icon)}
        />
      ) : (
        getInitials(name) || "?"
      )}
    </div>
  );
}

// The journal link fills in the journal name (DW, LJ and IJ links carry the
// username). "Change" shows the name field for a custom name; links from
// other sites show it straight away
function JournalFields() {
  const { watch, setValue, getValues } = useFormContext();
  const link: string = watch("journalLink") ?? "";
  const parsedName = parseJournalName(link);

  // A saved name that doesn't match the link was typed by hand: keep it
  const [isCustomName, setIsCustomName] = useState(() => {
    const savedName: string = getValues("journalName") ?? "";
    const savedLink: string = getValues("journalLink") ?? "";
    return Boolean(savedName) && savedName !== parseJournalName(savedLink);
  });

  useEffect(() => {
    if (isCustomName) return;
    setValue("journalName", parsedName ?? "", {
      shouldDirty: true,
      shouldValidate: true,
    });
  }, [parsedName, isCustomName, setValue]);

  const showNameField = isCustomName || (link.trim() !== "" && !parsedName);

  return (
    <div className="flex flex-col gap-4">
      <TextField
        name="journalLink"
        label="Journal link"
        placeholder="https://my-blorbo.dreamwidth.org/"
        type="url"
        inputMode="url"
        hint={
          parsedName && !isCustomName ? (
            <>
              Shows as{" "}
              <span className="font-medium text-foreground">@{parsedName}</span>{" "}
              ·{" "}
              <button
                type="button"
                className="underline underline-offset-4 hover:text-foreground"
                onClick={() => setIsCustomName(true)}
              >
                Change
              </button>
            </>
          ) : undefined
        }
      />

      {showNameField && (
        <div className="flex flex-col gap-1.5">
          {/* Typing here means the name no longer follows the link */}
          <div onInput={() => setIsCustomName(true)}>
            <TextField
              name="journalName"
              label="Journal name"
              placeholder="my_blorbo"
            />
          </div>
          {parsedName && isCustomName && (
            <button
              type="button"
              className="w-fit text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
              onClick={() => setIsCustomName(false)}
            >
              Use @{parsedName} from the link
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// "@" in the box, and the page address it makes underneath
function DisplayNameField() {
  return (
    <TextField
      name="displayName"
      label="Display name"
      prefix="@"
      placeholder="display_name"
      bare
      inputClassName="max-w-60"
      hint={<span>Only letters, numbers and _ allowed</span>}
    />
  );
}

const AC_FIELD_NAMES = [
  "acLength",
  "minThreadsAc",
  "maxThreadsAc",
  "acLink",
] as const;
type AcFieldName = (typeof AC_FIELD_NAMES)[number];

const AC_FIELDS = [
  { name: "acLength", label: "Comments needed", width: "w-12" },
  { name: "minThreadsAc", label: "Fewest threads", width: "w-9" },
  { name: "maxThreadsAc", label: "Most threads", width: "w-9" },
] as const;

// AC as a sentence: [15] comments over [1] to [3] threads
function AcLengthSentence() {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const inputFor = (index: number) => {
    const { name, label, width } = AC_FIELDS[index];
    return (
      <FormField
        control={control}
        name={name}
        render={({ field }) => (
          <FormControl>
            <Input
              {...field}
              value={field.value ?? ""}
              onChange={(e) => field.onChange(e.target.value)}
              type="number"
              inputMode="numeric"
              aria-label={label}
              placeholder={name === "acLength" ? "Total" : "–"}
              aria-invalid={Boolean(errors[name])}
              // Fill-in-the-blank: a tinted blank with an underline, no spinner arrows
              className={cn(
                width,
                "h-7 px-0 py-0 text-center text-sm md:text-sm tabular-nums rounded-sm rounded-b-none bg-muted/70 hover:bg-muted focus-visible:bg-muted border-0 border-b border-dashed border-muted-foreground/40 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-solid focus-visible:border-foreground [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
                errors[name] && "border-destructive",
              )}
            />
          </FormControl>
        )}
      />
    );
  };

  const messages = AC_FIELDS.map(({ name, label }) => {
    const message = errors[name]?.message;
    return message ? `${label}: ${message}` : null;
  }).filter(Boolean);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-sm">
        {inputFor(0)} comments over {inputFor(1)} to {inputFor(2)} threads
      </div>
      {messages.map((message) => (
        <p key={message} className="text-xs font-medium text-destructive">
          {message}
        </p>
      ))}
    </div>
  );
}
