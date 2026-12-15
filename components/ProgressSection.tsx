"use client";

import { useState } from "react";
import ProgressRing from "./ProgressRing";
import { coreLines, variationsOf } from "@/lib/openings";
import { averageAccuracy, gamesPlayed, type Progress } from "@/lib/progress";
import { getOpening } from "@/lib/openings";

type Props = { progress: Progress; onReset: () => void };

// Families the player has finished at least one line in.
function learnedFamilies(progress: Progress) {
  const counts = new Map<string, number>();
  for (const id of progress.lines) {
    const opening = getOpening(id);
    if (opening)
      counts.set(opening.family, (counts.get(opening.family) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}

export default function ProgressSection({ progress, onReset }: Props) {
  const [confirming, setConfirming] = useState(false);
  const families = learnedFamilies(progress);
  const average = averageAccuracy(progress);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Games", String(gamesPlayed(progress))],
          ["Lines", String(progress.lines.length)],
          ["Accuracy", average ? `${average.toFixed(0)}%` : "—"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white/5 py-2.5">
            <p className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
              {label}
            </p>
            <p className="text-sm font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      {families.length === 0 ? (
        <p className="text-text-secondary text-sm">
          Finish a line in Learn mode to start tracking progress.
        </p>
      ) : (
        <div className="scroll-soft flex max-h-40 flex-col gap-3 overflow-y-auto">
          {families.map(([family, done]) => {
            // Against the family's main lines, not its every last sideline.
            const core = coreLines(family).length;
            const total = Math.max(core || variationsOf(family).length, done);
            return (
              <div key={family} className="flex items-center gap-3">
                <ProgressRing value={done} total={total} size={40} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{family}</p>
                  <p className="text-text-secondary text-xs tabular-nums">
                    {done} / {total} lines
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {progress.traps.length > 0 && (
        <p className="text-text-secondary text-xs">
          {progress.traps.length} trap
          {progress.traps.length === 1 ? "" : "s"} practised
        </p>
      )}

      <button
        type="button"
        onClick={() => {
          if (!confirming) {
            setConfirming(true);
            return;
          }
          onReset();
          setConfirming(false);
        }}
        onBlur={() => setConfirming(false)}
        className="focus-visible:ring-primary/70 min-h-11 rounded-full bg-white/5 px-4 text-sm font-medium ring-1 ring-white/10 ring-inset transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
      >
        {confirming ? "Tap again to erase everything" : "Reset progress"}
      </button>
    </div>
  );
}
