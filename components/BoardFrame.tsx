import type { ReactNode } from "react";

import { GearIcon } from "./Icons";

type Props = {
  onSettings: () => void;
  evalBar?: ReactNode;
  wideBar?: ReactNode;
  children: ReactNode;
};

// The board, its settings button in the top corner, and the evaluation bar:
// down the side on a wide screen, across the top on a phone. The frame is no
// wider than the bar and the board together, so the button lines up with the
// board's own corner.
export default function BoardFrame({
  onSettings,
  evalBar,
  wideBar,
  children,
}: Props) {
  return (
    <div className="relative mx-auto w-full lg:max-w-[calc(100dvh-4.6rem+1.625rem)]">
      <button
        type="button"
        onClick={onSettings}
        aria-label="Board settings"
        title="Board settings"
        className="focus-visible:ring-primary/70 absolute top-0 right-4 grid h-7 w-7 place-items-center rounded-full text-white/75 transition duration-150 hover:bg-white/10 hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:outline-none sm:right-0"
      >
        <GearIcon />
      </button>

      <div className="mb-1.5 flex h-7 items-center px-4 pr-11 sm:px-0 sm:pr-9">
        <div className="min-w-0 flex-1 lg:hidden">{wideBar}</div>
      </div>

      <div className="flex w-full gap-1.5">
        <div className="hidden w-5 shrink-0 flex-col lg:flex">{evalBar}</div>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
