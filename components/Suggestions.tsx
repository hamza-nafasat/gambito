import QualityIcon from "./QualityIcon";
import { QUALITY, type Suggestion } from "@/lib/review";

type Props = { moves: Suggestion[]; title: string };

// The replies the engine likes best, or in a lesson the moves the line itself
// plays, labelled as they would be if played.
export default function Suggestions({ moves, title }: Props) {
  if (moves.length === 0) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-text-secondary text-[11px] font-medium tracking-[0.08em] uppercase">
        {title}
      </span>
      {moves.map((move) => (
        <div
          key={move.san}
          className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm"
        >
          <QualityIcon quality={move.quality} className="w-4 shrink-0" />
          <span className="font-medium">{move.san}</span>
          <span className="text-text-secondary ml-auto text-xs">
            {QUALITY[move.quality].label}
          </span>
        </div>
      ))}
    </div>
  );
}
