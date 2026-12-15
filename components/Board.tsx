"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { Chessboard } from "react-chessboard";
import QualityBadge from "./QualityBadge";
import MoveFlash from "./MoveFlash";
import Promotion from "./Promotion";
import type { Mark } from "@/lib/review";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

type Square = { from: string; to: string };
type Target = { to: string; capture: boolean };

type Props = {
  fen: string;
  orientation: "white" | "black";
  hint: Square | null;
  lastMove: Square | null;
  checkSquare: string | null;
  marks: Mark[];
  shake: number;
  interactive: boolean;
  promotion: Square | null;
  movesFrom: (square: string) => Target[];
  onDrop: (from: string, to: string) => boolean;
  onPromote: (piece: string) => void;
  onCancelPromotion: () => void;
};

const HINT = { boxShadow: "inset 0 0 0 4px var(--color-square-hint)" };
const LAST = { backgroundColor: "var(--color-square-last)" };
const CHECK = {
  background:
    "radial-gradient(circle, var(--color-square-check) 36%, transparent 72%)",
};
// Where the picked piece can go: a dot on an empty square, a ring on a capture.
const DOT = {
  background: "radial-gradient(circle, rgba(0,0,0,0.26) 20%, transparent 22%)",
};
const CAPTURE = { boxShadow: "inset 0 0 0 5px rgba(0,0,0,0.22)" };

export default function Board({
  fen,
  orientation,
  hint,
  lastMove,
  checkSquare,
  marks,
  shake,
  interactive,
  promotion,
  movesFrom,
  onDrop,
  onPromote,
  onCancelPromotion,
}: Props) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
  const animate = !reduced;
  const frame = useRef<HTMLDivElement>(null);
  // The square tapped first, for moving by clicks instead of dragging. It is
  // stored with its position, so a pick never carries over to the next move.
  const [pick, setPick] = useState<{ square: string; fen: string } | null>(null);
  const picked = pick && pick.fen === fen && interactive ? pick.square : null;

  // Nudge the board when a move is refused. Animating straight on the element
  // replays cleanly without a class to add and take away.
  useEffect(() => {
    if (!shake || reduced) return;
    frame.current?.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-7px)" },
        { transform: "translateX(7px)" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 320, easing: "ease-in-out" },
    );
  }, [shake, reduced]);

  function handleClick(square: string) {
    if (!interactive) return;
    // Only a square the picked piece can reach counts as a move, so tapping
    // somewhere else never looks like an illegal one.
    if (picked && movesFrom(picked).some((move) => move.to === square)) {
      if (onDrop(picked, square)) {
        setPick(null);
        return;
      }
    }
    // Tapping your own piece picks it up; anything else puts the piece down.
    setPick(movesFrom(square).length > 0 ? { square, fen } : null);
  }

  const squareStyles: Record<string, CSSProperties> = {};
  if (lastMove) {
    squareStyles[lastMove.from] = LAST;
    squareStyles[lastMove.to] = LAST;
  }
  if (checkSquare) squareStyles[checkSquare] = CHECK;
  if (picked) {
    squareStyles[picked] = { ...squareStyles[picked], ...LAST };
    for (const target of movesFrom(picked)) {
      squareStyles[target.to] = {
        ...squareStyles[target.to],
        ...(target.capture ? CAPTURE : DOT),
      };
    }
  }
  if (hint) {
    squareStyles[hint.from] = { ...squareStyles[hint.from], ...HINT };
    squareStyles[hint.to] = { ...squareStyles[hint.to], ...HINT };
  }

  return (
    <div
      ref={frame}
      className="relative overflow-hidden rounded-[20px] shadow-2xl shadow-black/50 ring-1 ring-black/30 max-sm:rounded-none"
    >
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
          onSquareClick: ({ square }) => handleClick(square),
          onPieceDrop: ({ sourceSquare, targetSquare }) =>
            targetSquare ? onDrop(sourceSquare, targetSquare) : false,
        }}
      />

      {/* Keyed by position so the tint replays on every new move. */}
      {marks.flatMap((mark) =>
        [mark.from, mark.to].map((square) => (
          <MoveFlash
            key={`${fen}-${square}`}
            quality={mark.quality}
            square={square}
            orientation={orientation}
          />
        )),
      )}

      {marks.map((mark) => (
        <QualityBadge
          key={mark.to}
          quality={mark.quality}
          square={mark.to}
          orientation={orientation}
        />
      ))}

      {promotion && (
        <Promotion
          white={promotion.to.endsWith("8")}
          onPick={onPromote}
          onCancel={onCancelPromotion}
        />
      )}
    </div>
  );
}
