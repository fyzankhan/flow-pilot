"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetPortal = Dialog.Portal;
export const SheetContent = ({ className, children, side = "left", ...props }: React.ComponentPropsWithoutRef<typeof Dialog.Content> & { side?: "left" | "right" }) => <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" /><Dialog.Content className={cn("fixed inset-y-0 z-50 flex w-72 flex-col border-r bg-background p-0 shadow-lg", side === "left" ? "left-0" : "right-0", className)} {...props}>{children}<Dialog.Close className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100"><X className="h-4 w-4" /><span className="sr-only">Close</span></Dialog.Close></Dialog.Content></Dialog.Portal>;
