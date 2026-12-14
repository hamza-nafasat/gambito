"use client";

import { useEffect, useRef } from "react";
import { toMovePairs } from "@/lib/helpers";
import { QUALITY } from "@/lib/review";
import type { Quality } from "@/lib/review";

type Props = {
  history: string[];
  current: number;
  qualities: (Quality | null)[];
};

export default function MoveList({ history, current, qualities }: Props) {
  const pairs = toMovePairs(history);
  const listRef = useRef<HTMLDivElement>(null);

  // Scroll the list itself; scrollIntoView would move the whole page.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [history.length]);

  return (
    <div>
      <span className="text-text-secondary mb-2 block text-[11px] font-medium tracking-[0.08em] uppercase">
        Moves
      </span>

      <div
        ref={listRef}
        className="scroll-soft h-40 overflow-y-auto rounded-2xl bg-white/5 p-1 ring-1 ring-white/10 ring-inset"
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
                    <span
                      key={half}
                      className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 ${
                        ply === current
                          ? "bg-primary/20 text-primary font-semibold"
                          : ""
                      }`}
                    >
                      {san}
                      {quality && (
                        <span
                          className={`text-xs font-bold ${QUALITY[quality].color}`}
                          title={QUALITY[quality].label}
                        >
                          {QUALITY[quality].glyph}
                        </span>
                      )}
                    </span>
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
