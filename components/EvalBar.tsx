import { scoreText, winChance } from "@/lib/review";
import type { Score } from "@/lib/stockfish";

type Props = {
  score: Score | null;
  orientation: "white" | "black";
};

export default function EvalBar({ score, orientation }: Props) {
  const white = score ? winChance(score) : 50;

  return (
    <div className="flex items-center gap-3">
      {/* White's share grows from whichever end White is playing from. */}
      <div
        className={`flex h-2 flex-1 overflow-hidden rounded-full bg-black/50 ${
          orientation === "black" ? "flex-row-reverse" : ""
        }`}
      >
        <div
          className="h-full bg-white transition-[width] duration-500 ease-out"
          style={{ width: `${white}%` }}
        />
      </div>
      <span className="w-11 text-right text-xs font-semibold text-white tabular-nums">
        {score ? scoreText(score) : "–"}
      </span>
    </div>
  );
}
