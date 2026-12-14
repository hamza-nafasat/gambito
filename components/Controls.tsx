import IconButton from "./IconButton";
import {
  BackIcon,
  FlipIcon,
  ForwardIcon,
  NewGameIcon,
  UndoIcon,
} from "./Icons";

type Props = {
  canBack: boolean;
  canForward: boolean;
  onBack: () => void;
  onForward: () => void;
  onUndo: () => void;
  onNewGame: () => void;
  onFlip: () => void;
};

export default function Controls(props: Props) {
  return (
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
      <IconButton label="New game" onClick={props.onNewGame}>
        <NewGameIcon />
      </IconButton>
      <IconButton label="Flip board" onClick={props.onFlip}>
        <FlipIcon />
      </IconButton>
    </div>
  );
}
