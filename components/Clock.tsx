import { clockText } from "@/lib/clock";

type Props = {
  white: number;
  black: number;
  turn: "w" | "b";
  orientation: "white" | "black";
};

// Amber under half a minute and red under ten seconds, which is where games
// are actually lost on time.
function tone(seconds: number) {
  if (seconds <= 10) return "text-blunder";
  if (seconds <= 30) return "text-inaccuracy";
  return "";
}

export default function Clock({ white, black, turn, orientation }: Props) {
  const sides: ["white" | "black", number][] = [
    ["white", white],
    ["black", black],
  ];
  // Your own clock sits on your side of the board, so the near one is yours.
  const rows = orientation === "white" ? [...sides].reverse() : sides;

  return (
    <div className="grid grid-cols-2 gap-2 text-center">
      {rows.map(([side, seconds]) => (
        <div
          key={side}
          className={`rounded-2xl py-2.5 ${
            turn === side[0] ? "bg-primary/15" : "bg-white/5"
          }`}
        >
          <p className="text-text-secondary text-[11px] tracking-[0.06em] uppercase">
            {side}
          </p>
          <p className={`text-lg font-semibold tabular-nums ${tone(seconds)}`}>
            {clockText(seconds)}
          </p>
        </div>
      ))}
    </div>
  );
}
