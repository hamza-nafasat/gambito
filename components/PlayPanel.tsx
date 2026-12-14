import MoveList from "./MoveList";
import HintButton from "./HintButton";
import IconButton from "./IconButton";
import Toast from "./Toast";
import {
  BackIcon,
  FlipIcon,
  ForwardIcon,
  NewGameIcon,
  UndoIcon,
} from "./Icons";
import Suggestions from "./Suggestions";
import type { Quality, Suggestion } from "@/lib/review";

type Props = {
  suggestions: Suggestion[];
  history: string[];
  qualities: (Quality | null)[];
  current: number;
  stats: string;
  status: string;
  message: string;
  thinking: boolean;
  canBack: boolean;
  canForward: boolean;
  onHint: () => void;
  onBack: () => void;
  onForward: () => void;
  onUndo: () => void;
  onNewGame: () => void;
  onFlip: () => void;
};

// Only what a game in progress needs. Everything else lives in the drawer.
export default function PlayPanel(props: Props) {
  return (
    <div className="flex flex-1 flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 max-lg:hidden">
          <div className="flex items-center justify-center gap-2">
            <IconButton
              label="Previous move"
              onClick={props.onBack}
              disabled={!props.canBack}
            >
              <BackIcon />
            </IconButton>
            <IconButton
              label="Next move"
              onClick={props.onForward}
              disabled={!props.canForward}
            >
              <ForwardIcon />
            </IconButton>
            <IconButton label="Undo" onClick={props.onUndo}>
              <UndoIcon />
            </IconButton>
            <IconButton label="Flip board" onClick={props.onFlip}>
              <FlipIcon />
            </IconButton>
            <IconButton label="New game" onClick={props.onNewGame}>
              <NewGameIcon />
            </IconButton>
          </div>
          <HintButton thinking={props.thinking} onClick={props.onHint} />
        </div>
        {props.stats && (
          <p className="text-text-secondary text-center text-xs">
            {props.stats}
          </p>
        )}
        <Toast message={props.message} />
      </div>

      <Suggestions moves={props.suggestions} />

      {/* Takes the slack so the panel matches the board. */}
      <MoveList
        history={props.history}
        current={props.current}
        qualities={props.qualities}
      />

      <p className="text-text-secondary text-center text-xs">{props.status}</p>
    </div>
  );
}
