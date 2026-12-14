import { QUALITY, type Quality } from "@/lib/review";

type Props = {
  quality: Quality;
  square: string;
  orientation: "white" | "black";
};

// Sits in the top corner of the square the move landed on. An SVG so the
// glyph scales with the board instead of needing a font size per breakpoint.
export default function QualityBadge({ quality, square, orientation }: Props) {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  const col = orientation === "white" ? file : 7 - file;
  const row = orientation === "white" ? 7 - rank : rank;
  const { glyph, label, color } = QUALITY[quality];

  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={label}
      className={`pointer-events-none absolute w-[5%] ${color}`}
      style={{
        left: `${(col + 0.8) * 12.5}%`,
        top: `${(row + 0.2) * 12.5}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="currentColor"
        stroke="var(--color-white)"
        strokeWidth="8"
      />
      <text
        x="50"
        y="50"
        textAnchor="middle"
        dominantBaseline="central"
        fill="var(--color-white)"
        fontSize={glyph.length > 1 ? 52 : 64}
        fontWeight="700"
      >
        {glyph}
      </text>
    </svg>
  );
}
