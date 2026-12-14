import QualityIcon from "./QualityIcon";
import { QUALITY, type Quality } from "@/lib/review";

export type Mistake = {
  ply: number;
  san: string;
  white: boolean;
  quality: Quality;
  lost: number;
};

type Props = {
  running: boolean;
  share: number; // 0-1 while analysing
  ready: boolean;
  whiteAccuracy: number;
  blackAccuracy: number;
  counts: [Quality, number][];
  mistakes: Mistake[];
  onRun: () => void;
  onJump: (ply: number) => void;
};

export default function ReviewPanel(props: Props) {
  if (props.running) {
    return (
      <div className="flex flex-col gap-2">
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="bg-primary h-full transition-[width] duration-200"
            style={{ width: `${Math.round(props.share * 100)}%` }}
          />
        </div>
        <p className="text-text-secondary text-center text-xs">
          Reviewing… {Math.round(props.share * 100)}%
        </p>
      </div>
    );
  }

  if (!props.ready) {
    return (
      <button
        type="button"
        onClick={props.onRun}
        className="focus-visible:ring-primary/70 min-h-11 w-full rounded-full bg-white/5 px-5 text-sm font-semibold ring-1 ring-white/10 ring-inset transition duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
      >
        Review game
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2 text-center">
        {[
          ["White", props.whiteAccuracy],
          ["Black", props.blackAccuracy],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl bg-white/5 py-3">
            <p className="text-text-secondary text-[11px] tracking-[0.08em] uppercase">
              {label}
            </p>
            <p className="text-primary text-lg font-semibold tabular-nums">
              {(value as number).toFixed(1)}%
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        {props.counts.map(([quality, count]) => (
          <div key={quality} className="flex items-center gap-2 text-sm">
            <QualityIcon quality={quality} className="w-4 shrink-0" />
            <span className="truncate">{QUALITY[quality].label}</span>
            <span className="text-text-secondary ml-auto tabular-nums">
              {count}
            </span>
          </div>
        ))}
      </div>

      {props.mistakes.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-text-secondary text-[11px] font-medium tracking-[0.08em] uppercase">
            Biggest mistakes
          </span>
          {props.mistakes.map((mistake) => (
            <button
              key={mistake.ply}
              type="button"
              onClick={() => props.onJump(mistake.ply)}
              className="focus-visible:ring-primary/70 flex min-h-11 items-center gap-2 rounded-xl bg-white/5 px-3 text-left text-sm transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
            >
              <QualityIcon quality={mistake.quality} className="w-4 shrink-0" />
              <span className="tabular-nums">
                {Math.floor(mistake.ply / 2) + 1}
                {mistake.white ? "." : "…"} {mistake.san}
              </span>
              <span className="text-text-secondary ml-auto text-xs tabular-nums">
                −{mistake.lost.toFixed(0)}%
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
