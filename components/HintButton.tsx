type Props = {
  label: string;
  thinking: boolean;
  onClick: () => void;
  compact?: boolean;
};

export default function HintButton({
  label,
  thinking,
  onClick,
  compact,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={thinking}
      className={`bg-primary hover:bg-primary-hover focus-visible:ring-primary/70 min-h-11 rounded-full text-sm font-semibold text-black shadow-lg transition duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent focus-visible:outline-none disabled:opacity-50 ${
        compact ? "flex-1 px-4" : "w-full px-5"
      }`}
    >
      {thinking ? "Thinking…" : label}
    </button>
  );
}
