import QualityIcon from "./QualityIcon";
import { squareAt } from "@/lib/helpers";
import type { Quality } from "@/lib/review";

type Props = {
  quality: Quality;
  square: string;
  orientation: "white" | "black";
};

const SIZE = 4.4;

// Half the badge hangs over the square's top corner, pulled back in when the
// square sits on an edge so the board never clips it.
function place(at: number) {
  return Math.min(Math.max(at, SIZE / 2), 100 - SIZE / 2);
}

export default function QualityBadge({ quality, square, orientation }: Props) {
  const { col, row } = squareAt(square, orientation);

  return (
    <QualityIcon
      quality={quality}
      className="pointer-events-none absolute w-[4.4%]"
      style={{
        left: `${place((col + 1) * 12.5)}%`,
        top: `${place(row * 12.5)}%`,
        transform: "translate(-50%, -50%)",
      }}
    />
  );
}
