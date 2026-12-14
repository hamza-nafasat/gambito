import Select from "./Select";
import MoveList from "./MoveList";
import Controls from "./Controls";
import { openings } from "@/lib/openings";
import type { Difficulty } from "@/lib/stockfish";

type Props = {
  playerColor: "white" | "black";
  difficulty: Difficulty;
  coachOpeningId: string;
  hintOpeningId: string;
  history: string[];
  status: string;
  thinking: boolean;
  onPlayerColor: (color: "white" | "black") => void;
  onDifficulty: (difficulty: Difficulty) => void;
  onCoachOpeningId: (id: string) => void;
  onHintOpeningId: (id: string) => void;
  onHint: () => void;
  onNewGame: () => void;
  onUndo: () => void;
  onFlip: () => void;
};

const openingOptions = [
  { value: "", label: "None (Stockfish)" },
  ...openings.map((opening) => ({
    value: opening.id,
    label: `${opening.name} (${opening.side})`,
  })),
];

export default function SidePanel(props: Props) {
  return (
    <aside className="bg-panel flex w-full flex-col gap-6 rounded-2xl p-6 lg:w-96">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Select
          label="Play as"
          value={props.playerColor}
          options={[
            { value: "white", label: "White" },
            { value: "black", label: "Black" },
          ]}
          onChange={(value) =>
            props.onPlayerColor(value as "white" | "black")
          }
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
        <Select
          label="Coach plays"
          value={props.coachOpeningId}
          options={openingOptions}
          onChange={props.onCoachOpeningId}
        />
        <Select
          label="Hints follow"
          value={props.hintOpeningId}
          options={openingOptions}
          onChange={props.onHintOpeningId}
        />
      </div>

      <button
        onClick={props.onHint}
        disabled={props.thinking}
        className="bg-primary hover:bg-primary-hover w-full rounded-xl px-4 py-3 text-sm font-medium text-black transition active:scale-95 disabled:opacity-50"
      >
        {props.thinking ? "Thinking…" : "Show Hint"}
      </button>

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
