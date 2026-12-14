import type { CSSProperties, ReactNode } from "react";
import { QUALITY, type Quality } from "@/lib/review";

// Drawn in a 100x100 box so one set of shapes works at any size.
const SHAPES: Record<Quality, ReactNode> = {
  brilliant: <Glyph text="!!" />,
  great: <Glyph text="!" />,
  book: (
    <g fill="var(--color-white)">
      <path d="M22 32q13-6 25 2v40q-12-8-25-2z" />
      <path d="M78 32q-13-6-25 2v40q12-8 25-2z" />
    </g>
  ),
  best: (
    <path
      fill="var(--color-white)"
      d="M50 20 57.6 39.5 78.5 40.7 62.4 54 67.6 74.3 50 63 32.4 74.3 37.6 54 21.5 40.7 42.4 39.5Z"
    />
  ),
  excellent: (
    <g fill="var(--color-white)">
      <rect x="23" y="49" width="13" height="31" rx="3" />
      <path d="M42 53 50 34q3-7 8-5t3 9l-2 10h15q6 0 5 6l-4 18q-1 8-9 8H46q-4 0-4-4z" />
    </g>
  ),
  good: <Stroke d="M32 51 45 64 69 37" />,
  inaccuracy: <Glyph text="?!" />,
  mistake: <Glyph text="?" />,
  miss: <Stroke d="M35 35 65 65M65 35 35 65" />,
  blunder: <Glyph text="??" />,
};

function Glyph({ text }: { text: string }) {
  return (
    <text
      x="50"
      y="50"
      textAnchor="middle"
      dominantBaseline="central"
      fill="var(--color-white)"
      fontSize={text.length > 1 ? 52 : 64}
      fontWeight="700"
    >
      {text}
    </text>
  );
}

function Stroke({ d }: { d: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="var(--color-white)"
      strokeWidth="11"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

type Props = {
  quality: Quality;
  className?: string;
  style?: CSSProperties;
};

export default function QualityIcon({ quality, className = "", style }: Props) {
  const { label, color } = QUALITY[quality];

  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={label}
      className={`${color} ${className}`}
      style={style}
    >
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="currentColor"
        stroke="var(--color-white)"
        strokeWidth="8"
      />
      {SHAPES[quality]}
    </svg>
  );
}
