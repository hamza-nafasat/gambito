"use client";

// Say the move and the answer to it before touching a piece. Seeing a move is
// not the same as calculating one, and this is the difference.
type Props = {
  moves: string[];
  candidate: string;
  replies: string[];
  reply: string;
  onCandidate: (san: string) => void;
  onReply: (san: string) => void;
  onSubmit: () => void;
};

function Chips({
  options,
  value,
  onPick,
}: {
  options: string[];
  value: string;
  onPick: (san: string) => void;
}) {
  return (
    <div className="scroll-soft flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
      {options.map((san) => (
        <button
          key={san}
          type="button"
          onClick={() => onPick(san)}
          className={`focus-visible:ring-primary/70 rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums transition-colors focus-visible:ring-2 focus-visible:outline-none ${
            value === san
              ? "bg-primary text-black"
              : "bg-white/5 hover:bg-white/10"
          }`}
        >
          {san}
        </button>
      ))}
    </div>
  );
}

export default function Commit(props: Props) {
  const needsReply = props.replies.length > 0;
  const ready = props.candidate !== "" && (!needsReply || props.reply !== "");

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 ring-inset">
      <p className="text-text-secondary text-[11px] font-semibold tracking-[0.06em] uppercase">
        Work it out first
      </p>
      <Chips
        options={props.moves}
        value={props.candidate}
        onPick={props.onCandidate}
      />
      {props.candidate && needsReply && (
        <>
          <p className="text-text-secondary text-xs">
            After {props.candidate}, what do they play?
          </p>
          <Chips
            options={props.replies}
            value={props.reply}
            onPick={props.onReply}
          />
        </>
      )}
      <button
        type="button"
        disabled={!ready}
        onClick={props.onSubmit}
        className="focus-visible:ring-primary/70 bg-primary hover:bg-primary-hover min-h-11 rounded-full px-4 text-sm font-semibold text-black transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-40"
      >
        {props.candidate ? `Play ${props.candidate}` : "Pick your move"}
      </button>
    </div>
  );
}
