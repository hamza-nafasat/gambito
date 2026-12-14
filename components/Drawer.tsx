"use client";

import { useEffect, type ReactNode } from "react";
import IconButton from "./IconButton";
import { CloseIcon } from "./Icons";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

// Slide-over for everything that is not needed while a move is being played.
export default function Drawer({ open, title, onClose, children }: Props) {
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close settings"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-label={title}
        className="bg-panel animate-slide scroll-soft relative flex h-full w-full max-w-sm flex-col gap-6 overflow-y-auto p-5 ring-1 ring-white/10 ring-inset sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          <IconButton label="Close" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}
