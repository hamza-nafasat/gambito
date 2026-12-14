"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { Chessboard } from "react-chessboard";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

type Square = { from: string; to: string };

type Props = {
  fen: string;
  orientation: "white" | "black";
  hint: Square | null;
  lastMove: Square | null;
  checkSquare: string | null;
  interactive: boolean;
  onDrop: (from: string, to: string) => boolean;
};

const HINT = { boxShadow: "inset 0 0 0 4px var(--color-square-hint)" };
const LAST = { backgroundColor: "var(--color-square-last)" };
const CHECK = {
  background:
    "radial-gradient(circle, var(--color-square-check) 36%, transparent 72%)",
};

export default function Board({
  fen,
  orientation,
  hint,
  lastMove,
  checkSquare,
  interactive,
  onDrop,
}: Props) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
  const animate = !reduced;

  const squareStyles: Record<string, CSSProperties> = {};
  if (lastMove) {
    squareStyles[lastMove.from] = LAST;
    squareStyles[lastMove.to] = LAST;
  }
  if (checkSquare) squareStyles[checkSquare] = CHECK;
  if (hint) {
    squareStyles[hint.from] = { ...squareStyles[hint.from], ...HINT };
    squareStyles[hint.to] = { ...squareStyles[hint.to], ...HINT };
  }

  return (
    <div className="overflow-hidden rounded-[20px] shadow-2xl shadow-black/50 ring-1 ring-black/30 max-sm:rounded-none">
      <Chessboard
        options={{
          position: fen,
          boardOrientation: orientation,
          squareStyles,
          allowDragging: interactive,
          allowDrawingArrows: false,
          arrows: hint
            ? [
                {
                  startSquare: hint.from,
                  endSquare: hint.to,
                  color: "var(--color-primary)",
                },
              ]
            : [],
          showNotation: true,
          showAnimations: animate,
          animationDurationInMs: animate ? 180 : 0,
          lightSquareStyle: { backgroundColor: "var(--color-board-light)" },
          darkSquareStyle: { backgroundColor: "var(--color-board-dark)" },
          darkSquareNotationStyle: { color: "var(--color-board-light)" },
          lightSquareNotationStyle: { color: "var(--color-board-dark)" },
          onPieceDrop: ({ sourceSquare, targetSquare }) =>
            targetSquare ? onDrop(sourceSquare, targetSquare) : false,
        }}
      />
    </div>
  );
}
