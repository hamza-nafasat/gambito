"use client";

import Picker from "./Picker";
import Segmented, { type Mode } from "./Segmented";
import { DRILLS, drillById } from "@/lib/drills";
import { patternsIn, puzzlesFor, type Band } from "@/lib/puzzles";
import type { Progress } from "@/lib/progress";

export type Kind = "patterns" | "technique";

type Props = {
  mode: Mode;
  kind: Kind;
  band: Band;
  pattern: string;
  drill: string;
  progress: Progress;
  onMode: (mode: Mode) => void;
  onKind: (kind: Kind) => void;
  onBand: (band: Band) => void;
  onPattern: (id: string) => void;
  onDrill: (id: string) => void;
};

export default function TacticsSetup(props: Props) {
  const { kind, band, progress } = props;

  const patterns = patternsIn(band).map((pattern) => ({
    id: pattern.id,
    name: pattern.name,
    tag: `${puzzlesFor(pattern.id, band).length} puzzles`,
    done: Boolean(progress.patterns[pattern.id]),
  }));

  const drills = DRILLS.map((drill) => ({
    id: drill.id,
    name: drill.name,
    tag: `${drillById(drill.id)?.budget} moves`,
    done: Boolean(progress.drills[drill.id]),
  }));

  return (
    <div className="flex flex-col gap-5">
      <Segmented
        value={props.mode}
        options={[
          { value: "play", label: "Play" },
          { value: "learn", label: "Learn" },
          { value: "beat", label: "Beat" },
          { value: "tactics", label: "Tactics" },
        ]}
        onChange={(value) => props.onMode(value as Mode)}
      />

      <Segmented
        label="What to practise"
        value={kind}
        options={[
          { value: "patterns", label: "Patterns" },
          { value: "technique", label: "Technique" },
        ]}
        onChange={(value) => props.onKind(value as Kind)}
      />

      {kind === "patterns" ? (
        <>
          <Segmented
            label="Difficulty"
            value={band}
            options={[
              { value: "easy", label: "Easy" },
              { value: "medium", label: "Medium" },
              { value: "hard", label: "Hard" },
            ]}
            onChange={(value) => props.onBand(value as Band)}
          />
          <Picker
            label="Pattern"
            value={props.pattern}
            items={patterns}
            emptyLabel="Pick a pattern"
            onChange={props.onPattern}
          />
          <p className="text-text-secondary text-sm">
            Real positions from games. The opponent goes wrong, then you find
            the move that punishes it.
          </p>
        </>
      ) : (
        <>
          <Picker
            label="Piece to master"
            value={props.drill}
            items={drills}
            emptyLabel="Pick a drill"
            onChange={props.onDrill}
          />
          <p className="text-text-secondary text-sm">
            A won position against the full-strength engine. Mate inside the
            move budget and the drill is yours.
          </p>
        </>
      )}
    </div>
  );
}
