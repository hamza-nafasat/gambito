// How the side scores in an opening in master games. Scores live between
// about 40% and 60%, so the bar spans that range to make the gaps visible;
// the number next to it is the real one. The tick marks an even score.
export default function StrengthBar({ value }: { value: number }) {
  const fill = Math.min(1, Math.max(0, (value - 0.4) / 0.2));

  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <span className="relative h-1.5 w-14 overflow-hidden rounded-full bg-white/10">
        <span
          className="bg-primary absolute inset-y-0 left-0"
          style={{ width: `${fill * 100}%` }}
        />
        <span className="absolute inset-y-0 left-1/2 w-px bg-white/40" />
      </span>
      <span className="text-text-secondary w-7 text-right text-[11px] tabular-nums">
        {Math.round(value * 100)}%
      </span>
    </span>
  );
}
