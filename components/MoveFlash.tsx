import { squareAt } from "@/lib/helpers";
import { QUALITY, type Quality } from "@/lib/review";

type Props = {
  quality: Quality;
  square: string;
  orientation: "white" | "black";
};

// Tints a square in the colour of the move's mark, then fades away.
export default function MoveFlash({ quality, square, orientation }: Props) {
  const { col, row } = squareAt(square, orientation);

  return (
    <div
      className={`animate-flash pointer-events-none absolute bg-current ${QUALITY[quality].color}`}
      style={{
        left: `${col * 12.5}%`,
        top: `${row * 12.5}%`,
        width: "12.5%",
        height: "12.5%",
      }}
    />
  );
}
