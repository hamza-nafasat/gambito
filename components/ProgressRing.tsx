type Props = { value: number; total: number; size?: number };

// Circumference of r=16, so the dash can be set straight from the fraction.
const LENGTH = 2 * Math.PI * 16;

export default function ProgressRing({ value, total, size = 44 }: Props) {
  const share = total > 0 ? Math.min(1, value / total) : 0;

  return (
    <svg
      viewBox="0 0 40 40"
      style={{ width: size, height: size }}
      className="shrink-0 -rotate-90"
      role="img"
      aria-label={`${value} of ${total}`}
    >
      <circle
        cx="20"
        cy="20"
        r="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        className="text-white/10"
      />
      <circle
        cx="20"
        cy="20"
        r="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${share * LENGTH} ${LENGTH}`}
        className="text-primary transition-[stroke-dasharray] duration-500"
      />
    </svg>
  );
}
