import IconButton from "./IconButton";
import { FlipIcon, NewGameIcon, UndoIcon } from "./Icons";

type Props = {
  onUndo: () => void;
  onNewGame: () => void;
  onFlip: () => void;
};

// The actions that are not needed on every move, so they sit in the drawer.
export default function Controls(props: Props) {
  return (
    <div className="flex items-center justify-center gap-3">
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
