"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { figurine, toMovePairs } from "@/lib/helpers";
import {
  serverSettings,
  settings as readSettings,
  subscribeSettings,
} from "@/lib/board-settings";
import QualityIcon from "./QualityIcon";
import type { Quality } from "@/lib/review";

type Props = {
  history: string[];
  current: number;
  qualities: (Quality | null)[];
  onSelect: (ply: number) => void;
};

export default function MoveList({
  history,
  current,
  qualities,
  onSelect,
}: Props) {
  const pairs = toMovePairs(history);
  const look = useSyncExternalStore(
    subscribeSettings,
    readSettings,
    serverSettings,
  );
  const listRef = useRef<HTMLDivElement>(null);

  // Scroll the list itself; scrollIntoView would move the whole page.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [history.length]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <span className="text-text-secondary mb-2 block text-[11px] font-medium tracking-[0.08em] uppercase">
        Moves
      </span>

      <div
        ref={listRef}
        className="scroll-soft min-h-16 flex-1 overflow-y-auto rounded-2xl bg-white/5 p-1 ring-1 ring-white/10 ring-inset"
      >
        {pairs.length === 0 ? (
          <p className="text-text-secondary px-3 py-3 text-sm">No moves yet.</p>
        ) : (
          <ol className="text-sm">
            {pairs.map((pair, index) => (
              <li
                key={index}
                className="grid grid-cols-[2rem_1fr_1fr] items-center gap-1 rounded-lg px-2 py-1 odd:bg-white/5"
              >
                <span className="text-text-secondary tabular-nums">
                  {index + 1}.
                </span>
                {pair.map((san, half) => {
                  const ply = index * 2 + half;
                  const quality = qualities[ply];

                  return (
                    <button
                      key={half}
                      type="button"
                      onClick={() => onSelect(ply)}
                      className={`focus-visible:ring-primary/70 flex items-center gap-1 rounded-md px-1.5 py-0.5 text-left transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none ${
                        ply === current
                          ? "bg-primary/20 text-primary font-semibold"
                          : ""
                      }`}
                    >
                      {look.notation === "figurine" ? figurine(san) : san}
                      {quality && (
                        <QualityIcon quality={quality} className="w-3.5" />
                      )}
                    </button>
                  );
                })}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
