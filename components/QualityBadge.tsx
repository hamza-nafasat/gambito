import QualityIcon from "./QualityIcon";
import type { Quality } from "@/lib/review";

type Props = {
  quality: Quality;
  square: string;
  orientation: "white" | "black";
};

// Sits in the top corner of the square the move landed on.
export default function QualityBadge({ quality, square, orientation }: Props) {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  const col = orientation === "white" ? file : 7 - file;
  const row = orientation === "white" ? 7 - rank : rank;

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
