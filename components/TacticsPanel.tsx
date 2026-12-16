import CoachCard from "./CoachCard";
import HintButton from "./HintButton";
import IconButton from "./IconButton";
import MoveList from "./MoveList";
import PanelButton from "./PanelButton";
import StartButton from "./StartButton";
import { BackIcon, ForwardIcon } from "./Icons";
import type { Verdict } from "@/lib/drills";
import type { Quality } from "@/lib/review";

type Props = {
  title: string;
  rating: number;
  seconds: number | null; // null when the puzzle is not being clocked
  gained: number;
  over: boolean;
  status: string;
  note: Verdict | null;
  aside: string; // one line about the kind being practised, or nothing
  commit: React.ReactNode;
  history: string[];
  current: number;
  qualities: (Quality | null)[];
  live: boolean;
  thinking: boolean;
  canBack: boolean;
  canForward: boolean;
  nextLabel: string;
  onBack: () => void;
  onForward: () => void;
  onHint: () => void;
  onSelect: (ply: number) => void;
  onNext: () => void;
  onRetry: () => void;
  onLeave: () => void;
};

export default function TacticsPanel(props: Props) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 ring-inset">
          {props.title}
        </span>
        {props.rating > 0 && (
          <span className="text-text-secondary rounded-full bg-white/5 px-3 py-1.5 text-xs tabular-nums">
            {props.rating}
          </span>
        )}
        {props.seconds !== null && (
          <span
            className={`rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold tabular-nums ${
              props.seconds <= 10 ? "text-blunder" : ""
            }`}
          >
            {props.seconds}s
          </span>
        )}
        {props.over && props.gained !== 0 && (
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold tabular-nums ${
              props.gained > 0
                ? "bg-primary/15 text-primary"
                : "text-blunder bg-white/5"
            }`}
          >
            {props.gained > 0 ? "+" : ""}
            {props.gained}
          </span>
        )}
      </div>

      <p className="text-center text-sm font-medium">{props.status}</p>
      {props.aside && (
        <p className="text-text-secondary text-center text-xs">{props.aside}</p>
      )}
      <CoachCard you={props.note} coach="" />
      {props.commit}

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-center gap-2">
          <IconButton
            label="Previous move"
            onClick={props.onBack}
            disabled={!props.canBack}
          >
            <BackIcon />
          </IconButton>
          <IconButton
            label="Next move"
            onClick={props.onForward}
            disabled={!props.canForward}
          >
            <ForwardIcon />
          </IconButton>
        </div>
        {props.live && (
          <HintButton thinking={props.thinking} onClick={props.onHint} />
        )}
      </div>

      <MoveList
        history={props.history}
        current={props.current}
        qualities={props.qualities}
        onSelect={props.onSelect}
      />

      <div className="flex flex-col gap-2">
        {props.over && (
          <StartButton label={props.nextLabel} onClick={props.onNext} />
        )}
        <div className="flex gap-2">
          <PanelButton label="Retry" onClick={props.onRetry} />
          <PanelButton label="Reset" onClick={props.onLeave} />
        </div>
      </div>
    </div>
  );
}
