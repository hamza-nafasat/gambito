"use client";

import { useState } from "react";
import Segmented, { type Mode } from "./Segmented";
import Picker, { type PickerItem } from "./Picker";
import LinePicker from "./LinePicker";
import Section from "./Section";
import IdeaCard from "./IdeaCard";
import {
  familiesFor,
  familyMoves,
  ranked,
  strengthOf,
  variationsOf,
  type Opening,
  type Side,
  type Sort,
} from "@/lib/openings";
import { ideaFor } from "@/lib/ideas";
import { lessonsFor } from "@/lib/lessons";
import Toggle from "./Toggle";
import { ANY } from "@/lib/learn";
import { trapsFor } from "@/lib/traps";
import type { Difficulty } from "@/lib/stockfish";
import { TIME_CONTROLS } from "@/lib/clock";

type Props = {
  mode: BoardMode;
  playerColor: "white" | "black";
  difficulty: Difficulty;
  coachFamily: string;
  coachVariationId: string;
  hintFamily: string;
  hintVariationId: string;
  coachTrapId: string;
  hintTrapId: string;
  doneLines: string[];
  recall: boolean;
  control: string;
  onMode: (mode: Mode) => void;
  onPlayerColor: (color: "white" | "black") => void;
  onDifficulty: (difficulty: Difficulty) => void;
  onCoachFamily: (family: string) => void;
  onCoachVariationId: (id: string) => void;
  onHintFamily: (family: string) => void;
  onHintVariationId: (id: string) => void;
  onCoachTrapId: (id: string) => void;
  onHintTrapId: (id: string) => void;
  onRecall: (on: boolean) => void;
  onControl: (id: string) => void;
};

function trapItems(side: Side, family: string): PickerItem[] {
  return trapsFor(side, family).map((trap) => ({
    id: trap.id,
    name: trap.name,
    tag: trap.opening,
  }));
}

// Tactics has no opening to pick, so it never reaches this panel.
type BoardMode = Exclude<Mode, "tactics">;

const LINE_LABEL: Record<BoardMode, string> = {
  play: "Coach plays",
  learn: "Line to learn",
  beat: "Opening to beat",
};

const SIDE_LABEL: Record<BoardMode, string> = {
  play: "Play as",
  learn: "Side to learn",
  beat: "Play as",
};

const SORTS = [
  { value: "played", label: "Most played" },
  { value: "strong", label: "Strongest" },
];

// Each opening carries a bar showing how the side scores in it.
function groupsFor(side: Side, whiteFamily: string, sort: Sort): PickerItem[] {
  const against = side === "black" ? whiteFamily : "";
  return ranked(familiesFor(side), side, against, sort).map((family) => ({
    id: family,
    name: family,
    moves: familyMoves(family),
    strength: strengthOf(family, side) ?? undefined,
  }));
}

// "Sicilian Defense: Najdorf Variation" reads as "Najdorf Variation" in a
// list that is already inside the Sicilian; the bare family line is its main
// line. Lines left with the same name are told apart by their first own move.
function variationName(opening: Opening) {
  return opening.name.split(": ")[1] ?? "Main line";
}

function variationItems(family: string, done: string[]): PickerItem[] {
  const all = variationsOf(family);
  const core = new Set(lessonsFor(family).map((lesson) => lesson.id));
  const counts = new Map<string, number>();
  for (const opening of all) {
    const name = variationName(opening);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }

  const lines = all.map((opening) => {
    const name = variationName(opening);
    const twin = all.find(
      (other) => other !== opening && variationName(other) === name,
    );
    const apart = twin
      ? opening.moves.findIndex((san, index) => san !== twin.moves[index])
      : -1;
    return {
      id: opening.id,
      name:
        counts.get(name)! > 1 && apart >= 0
          ? `${name} · ${Math.floor(apart / 2) + 1}${apart % 2 ? "…" : "."}${opening.moves[apart]}`
          : name,
      tag: opening.eco,
      done: done.includes(opening.id),
      core: core.has(opening.id),
      moves: opening.moves.join(" "),
    };
  });
  // Picked instead of a line to roam the whole family.
  return [{ id: ANY, name: "Any variation" }, ...lines];
}

export default function Settings(props: Props) {
  const { mode, playerColor } = props;
  const opponent = playerColor === "white" ? "black" : "white";
  // Learn goes through your own side's lines; otherwise the coach has the other side.
  const coachSide = mode === "learn" ? playerColor : opponent;
  const [sort, setSort] = useState<Sort>("played");
  // Traps belong to the opening on the board, which is the coach's line
  // unless you pointed your hints at one of your own.
  const hintOpening = props.hintFamily || props.coachFamily;
  const coachIdea = ideaFor(props.coachFamily);

  return (
    <div className="flex flex-col gap-5">
      <Segmented
        value={mode}
        options={[
          { value: "play", label: "Play" },
          { value: "learn", label: "Learn" },
          { value: "beat", label: "Beat" },
          { value: "tactics", label: "Tactics" },
        ]}
        onChange={(value) => props.onMode(value as Mode)}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Segmented
          label={SIDE_LABEL[mode]}
          value={props.playerColor}
          options={[
            { value: "white", label: "White" },
            { value: "black", label: "Black" },
          ]}
          onChange={(value) => props.onPlayerColor(value as "white" | "black")}
        />
        {mode !== "learn" && (
          <Segmented
            label="Difficulty"
            value={props.difficulty}
            options={[
              { value: "easy", label: "Easy" },
              { value: "medium", label: "Medium" },
              { value: "hard", label: "Hard" },
            ]}
            onChange={(value) => props.onDifficulty(value as Difficulty)}
          />
        )}
        {/* A clock belongs in the mode that is meant to be a real test. */}
        {mode === "beat" && (
          <Segmented
            label="Clock"
            value={props.control}
            options={TIME_CONTROLS.map((entry) => ({
              value: entry.id,
              label: entry.label,
            }))}
            onChange={props.onControl}
          />
        )}
      </div>

      <LinePicker
        label={`${LINE_LABEL[mode]} (${coachSide})`}
        groupLabel="No opening"
        group={props.coachFamily}
        lineId={props.coachVariationId}
        groups={groupsFor(coachSide, props.hintFamily, sort)}
        sorts={SORTS}
        sort={sort}
        onSort={(value) => setSort(value as Sort)}
        lines={variationItems(props.coachFamily, props.doneLines)}
        anyLabel="Main line"
        onGroup={props.onCoachFamily}
        onLine={props.onCoachVariationId}
      />

      {coachIdea && <IdeaCard idea={coachIdea} />}

      {mode === "learn" && (
        <Toggle
          label="Test me (no hints)"
          on={props.recall}
          onChange={props.onRecall}
        />
      )}

      {mode === "play" && (
        <>
          <LinePicker
            label="Hints follow"
            groupLabel="No opening"
            group={props.hintFamily}
            lineId={props.hintVariationId}
            groups={groupsFor(playerColor, props.coachFamily, sort)}
            sorts={SORTS}
            sort={sort}
            onSort={(value) => setSort(value as Sort)}
            lines={variationItems(props.hintFamily, props.doneLines)}
            anyLabel="Main line"
            onGroup={props.onHintFamily}
            onLine={props.onHintVariationId}
          />

          <Section title="Traps">
            <Picker
              label="Coach trap"
              value={props.coachTrapId}
              items={trapItems(opponent, props.coachFamily)}
              emptyLabel="No trap"
              onChange={props.onCoachTrapId}
            />
            <Picker
              label="Hint trap"
              value={props.hintTrapId}
              items={trapItems(playerColor, hintOpening)}
              emptyLabel="No trap"
              onChange={props.onHintTrapId}
            />
          </Section>
        </>
      )}
    </div>
  );
}
