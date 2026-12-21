import { Dispatch, ReactNode, SetStateAction } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "./ui/Drawer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/Dialog";
import { cn } from "../_utils/cn-utils";
import { Separator } from "./ui/Separator";

export interface DialogComponentProps {
  open: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
  trigger?: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  // "form": a narrow dialog for the lean thread and character forms, which
  // bring their own sticky footer
  size?: "default" | "form";
}

export function DesktopDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  size = "default",
}: DialogComponentProps) {
  const isForm = size === "form";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        className={cn(
          "max-h-[90vh] overflow-auto",
          isForm
            ? // No bottom padding: the form's sticky footer brings its own, so
              // nothing scrolls by underneath it
              "sm:max-w-[560px] pb-0"
            : "lg:p-8 sm:max-w-[70dvw] xl:max-w-[55dvw]"
        )}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={cn(!description && "sr-only")}>
            {description || title}
          </DialogDescription>
        </DialogHeader>
        {!isForm && <Separator className="my-2" />}
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function MobileDrawer({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  size = "default",
}: DialogComponentProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DrawerContent className="max-h-[70vh]">
        <div
          className={cn("p-4 overflow-y-auto", size === "form" && "pb-0")}
        >
          <DrawerHeader className="text-left px-0 py-6">
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
          </DrawerHeader>
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
