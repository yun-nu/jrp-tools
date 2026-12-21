"use client";

// Lean form fields for the thread and character dialogs: short labels,
// placeholders instead of help text, full width so fields can share a row

import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { ReactNode, useId } from "react";
import { useFormContext } from "react-hook-form";
import { cn } from "../_utils/cn-utils";
import { Button } from "./ui/Button";
import { Calendar } from "./ui/Calendar";
import { DialogClose } from "./ui/Dialog";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/Form";
import { Input } from "./ui/Input";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover";
import { Switch } from "./ui/Switch";
import { Textarea } from "./ui/Textarea";

type BaseFieldProps = {
  name: string;
  label: string;
  className?: string;
};

export function TextField({
  name,
  label,
  placeholder,
  hint,
  prefix,
  type = "text",
  inputMode,
  bare = false,
  inputClassName,
  className,
}: BaseFieldProps & {
  placeholder?: string;
  hint?: ReactNode;
  // Shown inside the box, before the value (e.g. "@")
  prefix?: string;
  type?: "text" | "number" | "url";
  inputMode?: "numeric" | "url";
  // No box and no visible label (it stays for screen readers): an underline
  // only, for fields that read as part of a heading, e.g. the character name
  bare?: boolean;
  inputClassName?: string;
}) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn("space-y-1.5 min-w-0", className)}>
          <FormLabel className={cn(bare && "sr-only")}>{label}</FormLabel>
          <div className="relative">
            {prefix && (
              <span
                aria-hidden="true"
                className={cn(
                  bare ? "left-0" : "left-3",
                  "absolute top-1/2 -translate-y-1/2 text-sm text-muted-foreground",
                )}
              >
                {prefix}
              </span>
            )}
            <FormControl>
              <Input
                {...field}
                value={field.value ?? ""}
                onChange={(e) => field.onChange(e.target.value)}
                type={type}
                inputMode={inputMode}
                placeholder={placeholder}
                className={cn(
                  "text-sm",
                  bare &&
                    "h-auto py-1 px-0 rounded-none border-0 border-b border-dashed focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-solid focus-visible:border-foreground aria-[invalid=true]:border-destructive",
                  // After the padding above, so it isn't merged away
                  prefix && (bare ? "pl-4" : "pl-7"),
                  inputClassName,
                )}
              />
            </FormControl>
          </div>
          {hint && <FormDescription className="text-xs">{hint}</FormDescription>}
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  );
}

export function TextareaField({
  name,
  label,
  placeholder,
  maxLength,
  className,
}: BaseFieldProps & { placeholder?: string; maxLength: number }) {
  const { control, watch } = useFormContext();
  const length = String(watch(name) ?? "").length;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn("space-y-1.5", className)}>
          <div className="flex items-baseline justify-between gap-2">
            <FormLabel>{label}</FormLabel>
            <span
              className={cn(
                "text-xs tabular-nums",
                length > maxLength ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {length} / {maxLength}
            </span>
          </div>
          <FormControl>
            <Textarea
              {...field}
              value={field.value ?? ""}
              placeholder={placeholder}
              className="min-h-20 text-sm resize-y"
            />
          </FormControl>
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  );
}

const MIN_DATE = new Date("2015-01-01");
const MAX_DATE = new Date("2028-01-01");

export function DateField({ name, label, className }: BaseFieldProps) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn("space-y-1.5 flex flex-col", className)}>
          <FormLabel>{label}</FormLabel>
          <Popover>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start px-3 font-normal",
                    !field.value && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="h-4 w-4 opacity-60" />
                  {field.value ? format(field.value, "MMM d, yyyy") : "Pick a date"}
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={field.value}
                defaultMonth={field.value}
                onSelect={field.onChange}
                disabled={(date) => date > MAX_DATE || date < MIN_DATE}
                autoFocus
              />
            </PopoverContent>
          </Popover>
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  );
}

// A row of buttons that acts like radio buttons, e.g. thread status
export function SegmentedField({
  name,
  label,
  options,
  className,
}: BaseFieldProps & { options: { value: string; label: string }[] }) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn("space-y-1.5 min-w-0", className)}>
          <span className="block text-sm font-medium">{label}</span>
          <div
            role="radiogroup"
            aria-label={label}
            className="grid gap-0.5 p-[3px] rounded-md bg-muted"
            style={{
              gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
            }}
          >
            {options.map((option) => {
              const isSelected = field.value === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => field.onChange(option.value)}
                  className={cn(
                    "h-[34px] px-1 rounded-sm text-sm truncate transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "bg-background font-semibold shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  );
}

export function SwitchField({
  name,
  label,
  description,
  className,
}: BaseFieldProps & { description?: string }) {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem
          className={cn("flex items-center gap-3 space-y-0", className)}
        >
          <FormControl>
            <Switch
              checked={Boolean(field.value)}
              onCheckedChange={field.onChange}
            />
          </FormControl>
          <div className="flex flex-col gap-0.5">
            <FormLabel className="font-medium">{label}</FormLabel>
            {description && (
              <FormDescription className="text-xs">
                {description}
              </FormDescription>
            )}
          </div>
        </FormItem>
      )}
    />
  );
}

// A titled group of fields, separated from the one above by a line
export function FormSection({
  title,
  aside,
  children,
}: {
  title?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();

  return (
    <div
      role={title ? "group" : undefined}
      aria-labelledby={title ? titleId : undefined}
      className="flex flex-col gap-4 pt-5 border-t first:pt-0 first:border-t-0 min-w-0"
    >
      {title && (
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          <h3 id={titleId} className="text-sm font-semibold">
            {title}
          </h3>
          {aside && (
            <span className="text-xs text-muted-foreground">{aside}</span>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

// Cancel on the left, actions on the right; stays in view while the form
// scrolls. It owns the dialog's bottom padding (see ResponsiveDialog), so the
// form can't show through below it
export function FormFooter({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-1 px-1 flex flex-col-reverse sm:flex-row sm:items-center gap-2 pt-4 pb-5 mt-2 border-t bg-background">
      <DialogClose asChild>
        <Button type="button" variant="ghost" className="sm:mr-auto">
          Cancel
        </Button>
      </DialogClose>
      {children}
    </div>
  );
}
