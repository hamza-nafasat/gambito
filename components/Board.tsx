"use client";

import { Chessboard } from "react-chessboard";

type Props = {
  fen: string;
  orientation: "white" | "black";
  hint: { from: string; to: string } | null;
  onDrop: (from: string, to: string) => boolean;
};

const HINT_STYLE = { backgroundColor: "rgba(255, 213, 79, 0.55)" };

export default function Board({ fen, orientation, hint, onDrop }: Props) {
  const squareStyles = hint
    ? { [hint.from]: HINT_STYLE, [hint.to]: HINT_STYLE }
    : {};

  return (
    <Chessboard
      options={{
        position: fen,
        boardOrientation: orientation,
        squareStyles,
        animationDurationInMs: 200,
        lightSquareStyle: { backgroundColor: "var(--color-board-light)" },
        darkSquareStyle: { backgroundColor: "var(--color-board-dark)" },
        boardStyle: { borderRadius: "12px", overflow: "hidden" },
        onPieceDrop: ({ sourceSquare, targetSquare }) =>
          targetSquare ? onDrop(sourceSquare, targetSquare) : false,
      }}
    />
  );
}
