"use client";

import { useState } from "react";
import { branches, familyAt, pickable } from "@/lib/tree";
import { moveNumber } from "@/lib/helpers";

type Props = { onPick: (family: string) => void };

// Walk the openings move by move, the way a player thinks about them, instead
// of looking for a name in a list.
export default function MoveTree({ onPick }: Props) {
  const [line, setLine] = useState<string[]>([]);
  const list = branches(line);
  const family = familyAt(line);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-7 items-center gap-2">
        <p className="text-text-secondary truncate text-xs">
          {line.length === 0
            ? "Start from the first move"
            : line
                .map((san, ply) =>
                  ply % 2 ? san : `${moveNumber(ply)}.${san}`,
                )
                .join(" ")}
        </p>
        {line.length > 0 && (
          <button
            type="button"
            onClick={() => setLine(line.slice(0, -1))}
            className="text-text-secondary focus-visible:ring-primary/70 ml-auto shrink-0 rounded-lg px-2 py-1 text-xs hover:text-white focus-visible:ring-2 focus-visible:outline-none"
          >
            Back
          </button>
        )}
      </div>

      {list.map((branch) => (
        <button
          key={branch.san}
          type="button"
          onClick={() => setLine([...line, branch.san])}
          className="focus-visible:ring-primary/70 flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
        >
          <span className="w-12 shrink-0 font-semibold">{branch.san}</span>
          <span className="text-text-secondary truncate text-xs">
            {branch.family || family}
          </span>
          <span className="text-text-secondary ml-auto shrink-0 text-xs tabular-nums">
            {branch.share}%
          </span>
        </button>
      ))}

      {list.length === 0 && (
        <p className="text-text-secondary text-xs">
          Past the busy part of the tree. Pick the line from the list above.
        </p>
      )}

      {pickable(family) && (
        <button
          type="button"
          onClick={() => onPick(family)}
          className="bg-primary hover:bg-primary-hover focus-visible:ring-primary/70 min-h-11 rounded-full px-5 text-sm font-semibold text-black transition duration-150 focus-visible:ring-2 focus-visible:outline-none"
        >
          Choose {family}
        </button>
      )}
    </div>
  );
}
