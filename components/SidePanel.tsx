import Segmented, { type Mode } from "./Segmented";
import Picker, { type PickerItem } from "./Picker";
import LinePicker from "./LinePicker";
import MoveList from "./MoveList";
import Controls from "./Controls";
import HintButton from "./HintButton";
import Section from "./Section";
import Toast from "./Toast";
import { families, variationsOf } from "@/lib/openings";
import { traps } from "@/lib/traps";
import type { Difficulty } from "@/lib/stockfish";
import type { Quality } from "@/lib/review";

type Props = {
  mode: Mode;
  playerColor: "white" | "black";
  difficulty: Difficulty;
  coachFamily: string;
  coachVariationId: string;
  hintFamily: string;
  hintVariationId: string;
  coachTrapId: string;
  hintTrapId: string;
  history: string[];
  qualities: (Quality | null)[];
  current: number;
  stats: string;
  status: string;
  message: string;
  thinking: boolean;
  canBack: boolean;
  canForward: boolean;
  onMode: (mode: Mode) => void;
  onPlayerColor: (color: "white" | "black") => void;
  onDifficulty: (difficulty: Difficulty) => void;
  onCoachFamily: (family: string) => void;
  onCoachVariationId: (id: string) => void;
  onHintFamily: (family: string) => void;
  onHintVariationId: (id: string) => void;
  onCoachTrapId: (id: string) => void;
  onHintTrapId: (id: string) => void;
  onHint: () => void;
  onBack: () => void;
  onForward: () => void;
  onNewGame: () => void;
  onUndo: () => void;
  onFlip: () => void;
};

const trapItems: PickerItem[] = traps.map((trap) => ({
  id: trap.id,
  name: trap.name,
  tag: trap.opening,
}));

const LINE_LABEL: Record<Mode, string> = {
  play: "Coach plays",
  learn: "Line to learn",
  beat: "Opening to beat",
};

const SIDE_LABEL: Record<Mode, string> = {
  play: "Play as",
  learn: "Side to learn",
  beat: "Play as",
};

function variationItems(family: string): PickerItem[] {
  return variationsOf(family).map((opening) => ({
    id: opening.id,
    name: opening.name,
    tag: opening.eco,
  }));
}

export default function SidePanel(props: Props) {
  const { mode } = props;

  return (
    <aside className="bg-panel/80 flex w-full flex-col gap-6 rounded-[20px] p-5 ring-1 ring-white/10 ring-inset backdrop-blur-xl sm:p-6 md:grid md:grid-cols-2 md:items-start lg:flex lg:flex-col lg:items-stretch">
      <div className="md:col-span-2 lg:col-span-1">
        <Segmented
          value={mode}
          options={[
            { value: "play", label: "Play" },
            { value: "learn", label: "Learn" },
            { value: "beat", label: "Beat" },
          ]}
          onChange={(value) => props.onMode(value as Mode)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:contents lg:grid lg:grid-cols-1">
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
      </div>

      <Section title="Opening">
        <LinePicker
          label={LINE_LABEL[mode]}
          groupLabel="No opening"
          group={props.coachFamily}
          lineId={props.coachVariationId}
          groups={families}
          lines={variationItems(props.coachFamily)}
          anyLabel="Any variation"
          onGroup={props.onCoachFamily}
          onLine={props.onCoachVariationId}
        />

        {mode === "play" && (
          <LinePicker
            label="Hints follow"
            groupLabel="No opening"
            group={props.hintFamily}
            lineId={props.hintVariationId}
            groups={families}
            lines={variationItems(props.hintFamily)}
            anyLabel="Any variation"
            onGroup={props.onHintFamily}
            onLine={props.onHintVariationId}
          />
        )}
      </Section>

      {mode === "play" && (
        <Section title="Traps">
          <Picker
            label="Coach trap"
            value={props.coachTrapId}
            items={trapItems}
            emptyLabel="No trap"
            onChange={props.onCoachTrapId}
          />
          <Picker
            label="Hint trap"
            value={props.hintTrapId}
            items={trapItems}
            emptyLabel="No trap"
            onChange={props.onHintTrapId}
          />
        </Section>
      )}

      {/* One full-width row on tablet, where the sticky bar owns the buttons. */}
      <div className="flex flex-col gap-6 md:col-span-2">
        <div className="flex flex-col gap-3">
          <div className="max-lg:hidden">
            <HintButton thinking={props.thinking} onClick={props.onHint} />
          </div>
          {props.stats && (
            <p className="text-text-secondary text-center text-xs">
              {props.stats}
            </p>
          )}
          <Toast message={props.message} />
        </div>

        <MoveList
          history={props.history}
          current={props.current}
          qualities={props.qualities}
        />

        <div className="flex flex-col gap-3">
          <div className="max-lg:hidden">
            <Controls
              canBack={props.canBack}
              canForward={props.canForward}
              onBack={props.onBack}
              onForward={props.onForward}
              onNewGame={props.onNewGame}
              onUndo={props.onUndo}
              onFlip={props.onFlip}
            />
          </div>
          <p className="text-text-secondary text-center text-xs">
            {props.status}
          </p>
        </div>
      </div>
    </aside>
  );
}
