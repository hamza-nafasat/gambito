"use client";

import Picker from "./Picker";
import Segmented, { type Mode } from "./Segmented";
import { DRILLS, drillById } from "@/lib/drills";
import {
  patternsIn,
  puzzlesFor,
  sacrificeNote,
  sacrificesIn,
  type Band,
} from "@/lib/puzzles";
import type { Progress } from "@/lib/progress";
import Toggle from "./Toggle";
import type { Kind } from "@/lib/rounds";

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
  calculate: boolean;
  timed: boolean;
  onPattern: (id: string) => void;
  onDrill: (id: string) => void;
  onCalculate: (on: boolean) => void;
  onTimed: (on: boolean) => void;
};

export default function TacticsSetup(props: Props) {
  const { kind, band, progress } = props;

  const motifs = (
    kind === "sacrifice" ? sacrificesIn(band) : patternsIn(band)
  ).map((motif) => ({
    id: motif.id,
    name: motif.name,
    tag: `${puzzlesFor(motif.id, band).length} puzzles`,
    done: Boolean(progress.patterns[motif.id]),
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
          { value: "sacrifice", label: "Sacrifices" },
          { value: "threats", label: "Threats" },
          { value: "technique", label: "Technique" },
        ]}
        onChange={(value) => props.onKind(value as Kind)}
      />

      {kind === "threats" ? (
        <>
          <p className="text-text-secondary text-sm">
            Their move, not yours. The board shows the position from your side
            and they are about to strike. Play the move you think is coming.
          </p>
          <Toggle
            label="Clock each one"
            on={props.timed}
            onChange={props.onTimed}
          />
        </>
      ) : kind !== "technique" ? (
        <>
          <Segmented
            label="Difficulty"
            value={band}
            options={[
              { value: "level", label: "My level" },
              { value: "easy", label: "Easy" },
              { value: "medium", label: "Medium" },
              { value: "hard", label: "Hard" },
            ]}
            onChange={(value) => props.onBand(value as Band)}
          />
          <Picker
            label={kind === "sacrifice" ? "Sacrifice" : "Pattern"}
            value={props.pattern}
            items={motifs}
            emptyLabel={
              kind === "sacrifice" ? "Pick a sacrifice" : "Pick a pattern"
            }
            onChange={props.onPattern}
          />
          <p className="text-text-secondary text-sm">
            {kind === "sacrifice"
              ? sacrificeNote(props.pattern) ||
                "Positions where the winning move gives material away. Find what the sacrifice buys."
              : "Real positions from games. The opponent goes wrong, then you find the move that punishes it."}
          </p>
          <Toggle
            label="Work it out before moving"
            on={props.calculate}
            onChange={props.onCalculate}
          />
          <Toggle
            label="Clock each one"
            on={props.timed}
            onChange={props.onTimed}
          />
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
