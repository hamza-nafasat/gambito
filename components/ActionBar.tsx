import HintButton from "./HintButton";
import { secondaryButton } from "./Controls";

type Props = {
  hintLabel: string;
  thinking: boolean;
  onHint: () => void;
  onNewGame: () => void;
  onUndo: () => void;
  onFlip: () => void;
};

// Sticky bar for phones, where the panel's own buttons are out of reach.
export default function ActionBar(props: Props) {
  return (
    <div className="bg-panel/90 fixed inset-x-0 bottom-0 z-40 border-t border-white/10 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-xl gap-2 [&_button]:whitespace-nowrap">
        <HintButton
          compact
          label={props.hintLabel}
          thinking={props.thinking}
          onClick={props.onHint}
        />
        <button
          type="button"
          onClick={props.onUndo}
          className={secondaryButton}
        >
          Undo
        </button>
        <button
          type="button"
          onClick={props.onNewGame}
          className={secondaryButton}
        >
          New
        </button>
        <button
          type="button"
          onClick={props.onFlip}
          className={secondaryButton}
        >
          Flip
        </button>
      </div>
    </div>
  );
}
