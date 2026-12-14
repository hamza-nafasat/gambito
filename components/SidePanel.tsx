import Select from "./Select";
import Picker, { type PickerItem } from "./Picker";
import LinePicker from "./LinePicker";
import MoveList from "./MoveList";
import Controls from "./Controls";
import { families, variationsOf } from "@/lib/openings";
import { traps } from "@/lib/traps";
import type { Difficulty } from "@/lib/stockfish";

type Props = {
  playerColor: "white" | "black";
  difficulty: Difficulty;
  coachFamily: string;
  coachVariationId: string;
  hintFamily: string;
  hintVariationId: string;
  coachTrapId: string;
  hintTrapId: string;
  history: string[];
  variation: string;
  status: string;
  message: string;
  thinking: boolean;
  onPlayerColor: (color: "white" | "black") => void;
  onDifficulty: (difficulty: Difficulty) => void;
  onCoachFamily: (family: string) => void;
  onCoachVariationId: (id: string) => void;
  onHintFamily: (family: string) => void;
  onHintVariationId: (id: string) => void;
  onCoachTrapId: (id: string) => void;
  onHintTrapId: (id: string) => void;
  onHint: () => void;
  onNewGame: () => void;
  onUndo: () => void;
  onFlip: () => void;
};

const trapItems: PickerItem[] = traps.map((trap) => ({
  id: trap.id,
  name: trap.name,
  tag: trap.opening,
}));

function variationItems(family: string): PickerItem[] {
  return variationsOf(family).map((opening) => ({
    id: opening.id,
    name: opening.name,
    tag: opening.eco,
  }));
}

export default function SidePanel(props: Props) {
  return (
    <aside className="bg-panel flex w-full flex-col gap-5 rounded-2xl p-6 lg:w-96">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Select
          label="Play as"
          value={props.playerColor}
          options={[
            { value: "white", label: "White" },
            { value: "black", label: "Black" },
          ]}
          onChange={(value) => props.onPlayerColor(value as "white" | "black")}
        />
        <Select
          label="Difficulty"
          value={props.difficulty}
          options={[
            { value: "easy", label: "Easy" },
            { value: "medium", label: "Medium" },
            { value: "hard", label: "Hard" },
          ]}
          onChange={(value) => props.onDifficulty(value as Difficulty)}
        />
      </div>

      <LinePicker
        label="Coach plays"
        groupLabel="No opening"
        group={props.coachFamily}
        lineId={props.coachVariationId}
        groups={families}
        lines={variationItems(props.coachFamily)}
        anyLabel="Any variation"
        onGroup={props.onCoachFamily}
        onLine={props.onCoachVariationId}
      />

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

      <button
        onClick={props.onHint}
        disabled={props.thinking}
        className="bg-primary hover:bg-primary-hover w-full rounded-xl px-4 py-3 text-sm font-medium text-black transition active:scale-95 disabled:opacity-50"
      >
        {props.thinking ? "Thinking…" : "Show Hint"}
      </button>

      {props.message && (
        <p className="bg-primary/15 text-primary rounded-xl px-4 py-3 text-center text-sm">
          {props.message}
        </p>
      )}

      {props.variation && (
        <p className="text-sm font-medium">{props.variation}</p>
      )}

      <MoveList history={props.history} />

      <Controls
        onNewGame={props.onNewGame}
        onUndo={props.onUndo}
        onFlip={props.onFlip}
      />

      <p className="text-text-secondary text-center text-sm">{props.status}</p>
    </aside>
  );
}
