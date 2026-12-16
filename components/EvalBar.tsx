import { scoreText, winChance } from "@/lib/review";
import type { Score } from "@/lib/stockfish";

type Props = {
  score: Score | null;
  orientation: "white" | "black";
  vertical?: boolean;
};

export default function EvalBar({ score, orientation, vertical }: Props) {
  const white = score ? winChance(score) : 50;
  const ahead = white >= 50;
  // White's share grows from the end White is playing from.
  const fromStart = orientation === "white";
  const label = score ? scoreText(score).replace(/^\+/, "") : "0.0";

  // The number sits at the end of whoever is ahead, in that side's colour.
  const corner = vertical
    ? ahead === fromStart
      ? "bottom-0.5"
      : "top-0.5"
    : ahead === fromStart
      ? "left-1"
      : "right-1";

  return (
    <div
      className={`relative overflow-hidden rounded-[4px] bg-[#4d4843] ring-1 ring-black/30 ring-inset ${
        vertical ? "min-h-0 w-full flex-1" : "h-5 w-full"
      }`}
    >
      <div
        className={`absolute bg-white transition-all duration-500 ${
          vertical
            ? `inset-x-0 ${fromStart ? "bottom-0" : "top-0"}`
            : `inset-y-0 ${fromStart ? "left-0" : "right-0"}`
        }`}
        style={vertical ? { height: `${white}%` } : { width: `${white}%` }}
      />
      <span
        className={`absolute text-[9px] leading-none font-bold tabular-nums ${corner} ${
          vertical ? "inset-x-0 text-center" : "top-1/2 -translate-y-1/2"
        } ${ahead ? "text-[#2b2825]" : "text-white"}`}
      >
        {label}
      </span>
    </div>
  );
}
