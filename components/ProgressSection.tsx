"use client";

import { useState } from "react";
import ProgressRing from "./ProgressRing";
import { familyMoves, getOpening, sideOf, variationsOf } from "@/lib/openings";
import { lessonById, lessonsFor } from "@/lib/lessons";
import {
  averageAccuracy,
  gamesPlayed,
  type Blunder,
  type Progress,
} from "@/lib/progress";
import { dueMistakes, dueNow } from "@/lib/schedule";
import { weaknesses } from "@/lib/weakness";

type Props = {
  progress: Progress;
  onReview: (id: string) => void;
  onDrill: (blunder: Blunder) => void;
  onPractise: (motif: string) => void;
  onReset: () => void;
};

function lineName(id: string) {
  return lessonById(id)?.name ?? getOpening(id)?.name ?? id;
}

// Which part of a repertoire a family fills: your own opening as White, or
// your answer to one of White's first moves.
function slotOf(family: string) {
  if (sideOf(family) === "white") return "As White";
  return `vs 1.${familyMoves(family).split(" ")[0]}`;
}

// Families the player has finished at least one line in.
function learnedFamilies(progress: Progress) {
  const counts = new Map<string, number>();
  for (const id of Object.keys(progress.lines)) {
    const opening = getOpening(id);
    if (opening)
      counts.set(opening.family, (counts.get(opening.family) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]);
}

export default function ProgressSection({
  progress,
  onReview,
  onDrill,
  onPractise,
  onReset,
}: Props) {
  const [confirming, setConfirming] = useState(false);
  const families = learnedFamilies(progress);
  const average = averageAccuracy(progress);
  const due = dueNow(progress);
  const patterns = Object.keys(progress.patterns).length;
  const drills = Object.keys(progress.drills).length;
  const waiting = dueMistakes(progress);
  const weak = weaknesses(progress);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {[
          ["Rating", String(progress.rating)],
          ["Games", String(gamesPlayed(progress))],
          ["Lines", String(Object.keys(progress.lines).length)],
          ["Accuracy", average ? `${average.toFixed(0)}%` : "Not yet"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white/5 py-2.5">
            <p className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
              {label}
            </p>
            <p className="text-sm font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      {due.length > 0 && (
        <div className="bg-primary/10 flex flex-col gap-1.5 rounded-2xl p-3">
          <p className="text-primary text-[11px] font-semibold tracking-[0.06em] uppercase">
            Due today · {due.length}
          </p>
          {/* Four at a time; the rest come round as these are cleared. */}
          {due.slice(0, 4).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onReview(id)}
              className="focus-visible:ring-primary/70 truncate rounded-lg px-2 py-1 text-left text-sm transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
            >
              {lineName(id)}
            </button>
          ))}
        </div>
      )}

      {weak.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-2xl bg-white/5 p-3">
          <p className="text-text-secondary text-[11px] font-semibold tracking-[0.06em] uppercase">
            What keeps costing you
          </p>
          {weak.map((entry) => (
            <button
              key={entry.motif}
              type="button"
              onClick={() => onPractise(entry.motif)}
              className="focus-visible:ring-primary/70 flex items-center gap-2 rounded-lg px-2 py-1 text-left text-sm transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="font-medium">{entry.name}</span>
              <span className="text-text-secondary ml-auto text-xs tabular-nums">
                {entry.count} missed
              </span>
            </button>
          ))}
        </div>
      )}

      {progress.mistakes.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-2xl bg-white/5 p-3">
          <p className="text-text-secondary text-[11px] font-semibold tracking-[0.06em] uppercase">
            Your mistakes · {waiting.length} due
          </p>
          {waiting.length === 0 && (
            <p className="text-text-secondary text-sm">
              All {progress.mistakes.length} are resting. Each one comes back
              on its own day.
            </p>
          )}
          {waiting.slice(0, 3).map((blunder) => (
            <button
              key={blunder.fen}
              type="button"
              onClick={() => onDrill(blunder)}
              className="focus-visible:ring-primary/70 flex items-center gap-2 rounded-lg px-2 py-1 text-left text-sm transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="font-medium">{blunder.played}</span>
              <span className="text-text-secondary ml-auto text-xs tabular-nums">
                −{blunder.lost}%
              </span>
            </button>
          ))}
        </div>
      )}

      {(patterns > 0 || drills > 0) && (
        <div className="flex flex-col gap-1.5 rounded-2xl bg-white/5 p-3">
          <p className="text-text-secondary text-[11px] font-semibold tracking-[0.06em] uppercase">
            Tactics
          </p>
          <p className="text-sm">
            {patterns} motif{patterns === 1 ? "" : "s"} practised ·{" "}
            {drills} drill{drills === 1 ? "" : "s"} won
          </p>
        </div>
      )}

      {families.length === 0 ? (
        <p className="text-text-secondary text-sm">
          Finish a line in Learn mode to start tracking progress.
        </p>
      ) : (
        <div className="scroll-soft flex max-h-40 flex-col gap-3 overflow-y-auto">
          {[...Map.groupBy(families, ([family]) => slotOf(family))].map(
            ([slot, group]) => (
              <div key={slot} className="flex flex-col gap-2">
                <p className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
                  {slot}
                </p>
                {group.map(([family, done]) => {
                  // Against the family's lessons, not its sidelines.
                  const core = lessonsFor(family).length;
                  const total = Math.max(
                    core || variationsOf(family).length,
                    done,
                  );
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
            ),
          )}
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
        className="focus-visible:ring-primary/70 min-h-11 rounded-full bg-white/5 px-4 text-sm font-medium ring-1 ring-white/10 ring-inset transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
      >
        {confirming ? "Tap again to erase everything" : "Reset progress"}
      </button>
    </div>
  );
}
