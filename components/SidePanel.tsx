import Select from "./Select";
import Picker, { type PickerItem } from "./Picker";
import MoveList from "./MoveList";
import Controls from "./Controls";
import { openings } from "@/lib/openings";
import { traps } from "@/lib/traps";
import type { Difficulty } from "@/lib/stockfish";

type Props = {
  playerColor: "white" | "black";
  difficulty: Difficulty;
  coachOpeningId: string;
  hintOpeningId: string;
  coachTrapId: string;
  hintTrapId: string;
  history: string[];
  status: string;
  message: string;
  thinking: boolean;
  onPlayerColor: (color: "white" | "black") => void;
  onDifficulty: (difficulty: Difficulty) => void;
  onCoachOpeningId: (id: string) => void;
  onHintOpeningId: (id: string) => void;
  onCoachTrapId: (id: string) => void;
  onHintTrapId: (id: string) => void;
  onHint: () => void;
  onNewGame: () => void;
  onUndo: () => void;
  onFlip: () => void;
};

const openingItems: PickerItem[] = openings.map((opening) => ({
  id: opening.id,
  name: opening.name,
  group: opening.family,
  tag: opening.eco,
}));

const trapItems: PickerItem[] = traps.map((trap) => ({
  id: trap.id,
  name: trap.name,
  group: trap.opening,
  tag: trap.side,
}));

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

      <Picker
        label="Coach plays"
        value={props.coachOpeningId}
        items={openingItems}
        emptyLabel="No opening"
        onChange={props.onCoachOpeningId}
      />
      <Picker
        label="Hints follow"
        value={props.hintOpeningId}
        items={openingItems}
        emptyLabel="No opening"
        onChange={props.onHintOpeningId}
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
