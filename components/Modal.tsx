"use client";

import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
};

// A real dialog, so the browser handles Esc, focus and the backdrop for us.
export default function Modal({ open, title, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
      className="bg-panel/95 animate-pop-in text-white backdrop:bg-black/55 m-auto w-[min(92vw,30rem)] rounded-[22px] p-0 shadow-2xl shadow-black/60 ring-1 ring-white/10 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between gap-4 px-5 pt-5">
        <h2 className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="focus-visible:ring-primary/70 text-text-secondary flex h-9 w-9 items-center justify-center rounded-full transition duration-150 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:outline-none"
        >
          <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4">
            <path
              d="M5 5l10 10M15 5L5 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <div className="scroll-soft max-h-[72vh] overflow-y-auto px-5 pt-4 pb-5">
        {children}
      </div>
    </dialog>
  );
}
