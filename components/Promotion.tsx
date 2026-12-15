const PIECES: [string, string, string][] = [
  ["q", "♛", "Queen"],
  ["r", "♜", "Rook"],
  ["b", "♝", "Bishop"],
  ["n", "♞", "Knight"],
];

type Props = {
  white: boolean;
  onPick: (piece: string) => void;
  onCancel: () => void;
};

// Sits over the board while a pawn waits to be promoted.
export default function Promotion({ white, onPick, onCancel }: Props) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-black/55"
      onClick={onCancel}
    >
      <div
        className="bg-panel flex gap-2 rounded-[20px] p-3 shadow-2xl shadow-black/50 ring-1 ring-white/10 ring-inset"
        onClick={(event) => event.stopPropagation()}
      >
        {PIECES.map(([piece, glyph, label]) => (
          <button
            key={piece}
            type="button"
            aria-label={label}
            title={label}
            onClick={() => onPick(piece)}
            className={`focus-visible:ring-primary/70 flex h-14 w-14 items-center justify-center rounded-2xl text-3xl leading-none transition duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:outline-none ${
              white
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-white/90 text-black hover:bg-white"
            }`}
          >
            {glyph}
          </button>
        ))}
      </div>
    </div>
  );
}
