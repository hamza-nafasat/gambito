import type { ReactNode } from "react";

import { GearIcon } from "./Icons";

type Props = {
  onSettings: () => void;
  evalBar?: ReactNode;
  children: ReactNode;
};

// The board with its own left rail: settings on top, evaluation bar below.
export default function BoardFrame({ onSettings, evalBar, children }: Props) {
  return (
    <div className="flex w-full justify-center gap-2 pl-1 sm:gap-2.5 sm:pl-0">
      <div className="flex w-8 shrink-0 flex-col items-center gap-2">
        <button
          type="button"
          onClick={onSettings}
          aria-label="Board settings"
          title="Board settings"
          className="focus-visible:ring-primary/70 grid h-7 w-7 shrink-0 place-items-center rounded-full text-white/75 transition duration-150 hover:bg-white/10 hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:outline-none"
        >
          <GearIcon />
        </button>
        {evalBar}
      </div>
      <div className="min-w-0 flex-1 lg:max-w-[calc(100dvh-2.5rem)]">
        {children}
      </div>
    </div>
  );
}
