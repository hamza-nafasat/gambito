type Props = {
  onNewGame: () => void;
  onUndo: () => void;
  onFlip: () => void;
};

const button =
  "flex-1 rounded-xl bg-white/5 px-4 py-3 text-sm transition hover:bg-white/10 active:scale-95";

export default function Controls({ onNewGame, onUndo, onFlip }: Props) {
  return (
    <div className="flex gap-2">
      <button onClick={onNewGame} className={button}>
        New Game
      </button>
      <button onClick={onUndo} className={button}>
        Undo
      </button>
      <button onClick={onFlip} className={button}>
        Flip
      </button>
    </div>
  );
}
