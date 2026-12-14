type Props = {
  onNewGame: () => void;
  onUndo: () => void;
  onFlip: () => void;
};

export const secondaryButton =
  "focus-visible:ring-primary/70 min-h-11 flex-1 rounded-full whitespace-nowrap bg-white/5 px-4 text-sm ring-1 ring-white/10 ring-inset transition duration-150 hover:bg-white/10 active:scale-[0.97] focus-visible:ring-2 focus-visible:outline-none";

export default function Controls({ onNewGame, onUndo, onFlip }: Props) {
  return (
    <div className="flex gap-2">
      <button type="button" onClick={onNewGame} className={secondaryButton}>
        New Game
      </button>
      <button type="button" onClick={onUndo} className={secondaryButton}>
        Undo
      </button>
      <button type="button" onClick={onFlip} className={secondaryButton}>
        Flip
      </button>
    </div>
  );
}
