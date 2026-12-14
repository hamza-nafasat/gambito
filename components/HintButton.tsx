import { HintIcon } from "./Icons";

type Props = {
  thinking: boolean;
  onClick: () => void;
  compact?: boolean;
};

export default function HintButton({ thinking, onClick, compact }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={thinking}
      aria-label="Hint"
      title="Hint"
      className={`bg-primary hover:bg-primary-hover focus-visible:ring-primary/70 flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold whitespace-nowrap text-black shadow-lg transition duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50 ${
        compact ? "min-w-0 flex-1 px-3" : "w-full px-5"
      }`}
    >
      <HintIcon />
      {/* On very narrow phones the bar only has room for the icon. */}
      <span className={compact ? "max-[360px]:hidden" : ""}>
        {thinking ? "…" : "Hint"}
      </span>
    </button>
  );
}
