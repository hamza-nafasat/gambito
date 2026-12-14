import QualityIcon from "./QualityIcon";
import { squareAt } from "@/lib/helpers";
import type { Quality } from "@/lib/review";

type Props = {
  quality: Quality;
  square: string;
  orientation: "white" | "black";
};

// Sits in the top corner of the square the move landed on.
export default function QualityBadge({ quality, square, orientation }: Props) {
  const { col, row } = squareAt(square, orientation);

  return (
    <QualityIcon
      quality={quality}
      className="pointer-events-none absolute w-[5%]"
      style={{
        left: `${(col + 0.8) * 12.5}%`,
        top: `${(row + 0.2) * 12.5}%`,
        transform: "translate(-50%, -50%)",
      }}
    />
  );
}
