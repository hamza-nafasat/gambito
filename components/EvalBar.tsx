import { scoreText, winChance } from "@/lib/review";
import type { Score } from "@/lib/stockfish";

type Props = {
  score: Score | null;
  orientation: "white" | "black";
};

export default function EvalBar({ score, orientation }: Props) {
  const white = score ? winChance(score) : 50;

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-1.5">
      {/* White's share grows from whichever end White is playing from. */}
      <div
        className={`flex w-2.5 flex-1 overflow-hidden rounded-full bg-black/55 ${
          orientation === "black" ? "flex-col" : "flex-col-reverse"
        }`}
      >
        <div
          className="w-full bg-white transition-[height] duration-500 ease-out"
          style={{ height: `${white}%` }}
        />
      </div>
      <span className="text-[10px] leading-none font-semibold text-white tabular-nums">
        {score ? scoreText(score) : "–"}
      </span>
    </div>
  );
}
