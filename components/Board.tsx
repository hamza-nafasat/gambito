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
import {
  BOARDS,
  SPEEDS,
  serverSettings,
  settings as readSettings,
  subscribeSettings,
} from "@/lib/board-settings";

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
  alternates?: Square[];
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
// A soft wash rather than a block of colour, so the piece stays readable.
const LAST = {
  backgroundColor: "var(--color-square-last)",
  animation: "fade 160ms ease-out",
};
const LAST_TO = {
  ...LAST,
  boxShadow:
    "inset 0 0 0 3px color-mix(in srgb, var(--color-square-last) 70%, transparent)",
};
const CHECK = {
  backgroundImage:
    "radial-gradient(circle, var(--color-square-check) 36%, transparent 72%)",
  animation: "pulse-soft 1.8s ease-in-out infinite",
};
// Where the picked piece can go: a dot on an empty square, a ring on a capture.
const DOT = {
  backgroundImage:
    "radial-gradient(circle, rgba(0,0,0,0.26) 20%, transparent 22%)",
  animation: "pop 160ms cubic-bezier(0.2, 0.9, 0.3, 1.2)",
};
const CAPTURE = {
  boxShadow: "inset 0 0 0 5px rgba(0,0,0,0.22)",
  animation: "pop 160ms cubic-bezier(0.2, 0.9, 0.3, 1.2)",
};

const FILES = "abcdefgh";

// A square's name in the colour of the opposite square, the way a printed
// diagram marks its edges.
function labelColour(square: string, light: string, dark: string) {
  const isLight = (FILES.indexOf(square[0]) + Number(square[1])) % 2 === 0;
  return { color: isLight ? dark : light };
}

// Edge coordinates, printed inside the board's own corner squares.
const EDGE_FILE = { fontSize: "1.1em", fontWeight: 700, bottom: 2, right: 5 };
const EDGE_RANK = { fontSize: "1.1em", fontWeight: 700, top: 3, left: 4 };

export default function Board({
  fen,
  orientation,
  hint,
  alternates,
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
  const look = useSyncExternalStore(
    subscribeSettings,
    readSettings,
    serverSettings,
  );
  const speed = reduced ? 0 : SPEEDS[look.animation];
  const animate = speed > 0;
  const [, light, dark] = BOARDS[look.board];
  const frame = useRef<HTMLDivElement>(null);
  // The square tapped first, for moving by clicks instead of dragging. It is
  // stored with its position, so a pick never carries over to the next move.
  const [pick, setPick] = useState<{ square: string; fen: string } | null>(
    null,
  );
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
  if (lastMove && look.lastMove) {
    squareStyles[lastMove.from] = LAST;
    squareStyles[lastMove.to] = LAST_TO;
  }
  if (checkSquare) squareStyles[checkSquare] = CHECK;
  if (picked) {
    squareStyles[picked] = { ...squareStyles[picked], ...LAST };
    if (look.legalMoves) {
      for (const target of movesFrom(picked)) {
        squareStyles[target.to] = {
          ...squareStyles[target.to],
          ...(target.capture ? CAPTURE : DOT),
        };
      }
    }
  }
  if (hint) {
    squareStyles[hint.from] = { ...squareStyles[hint.from], ...HINT };
    squareStyles[hint.to] = { ...squareStyles[hint.to], ...HINT };
  }

  const board = (
    <div
      ref={frame}
      data-pieces={look.pieces}
      className="relative overflow-hidden rounded-[20px] shadow-2xl shadow-black/50 ring-1 ring-black/30 max-sm:rounded-none"
    >
      <Chessboard
        options={{
          position: fen,
          boardOrientation: orientation,
          squareStyles,
          allowDragging: interactive,
          allowDrawingArrows: false,
          // The engine's first choice in full colour, its next two faded.
          arrows: hint
            ? [
                ...(alternates ?? []).map((move) => ({
                  startSquare: move.from,
                  endSquare: move.to,
                  color:
                    "color-mix(in srgb, var(--color-primary) 38%, transparent)",
                })),
                {
                  startSquare: hint.from,
                  endSquare: hint.to,
                  color: "var(--color-primary)",
                },
              ]
            : [],
          showNotation: look.coordinates === "inside",
          alphaNotationStyle: EDGE_FILE,
          numericNotationStyle: EDGE_RANK,
          // A custom renderer replaces the layer the board paints highlights
          // on, so that layer is rebuilt here, with the square's name on top.
          squareRenderer: ({ square, children }) => (
            <div
              style={{ width: "100%", height: "100%", ...squareStyles[square] }}
            >
              {children}
              {look.coordinates === "squares" && (
                <span
                  className="pointer-events-none absolute top-[3px] right-[4px] text-[12px] leading-none font-normal tracking-tight select-none sm:text-[14px]"
                  style={labelColour(square, light, dark)}
                >
                  {square}
                </span>
              )}
            </div>
          ),
          showAnimations: animate,
          animationDurationInMs: speed,
          lightSquareStyle: { backgroundColor: light },
          darkSquareStyle: { backgroundColor: dark },
          darkSquareNotationStyle: { color: light },
          lightSquareNotationStyle: { color: dark },
          onSquareClick: ({ square }) => handleClick(square),
          // Dragging a piece shows its moves too, not just tapping it.
          onPieceDrag: ({ square }) => setPick(square ? { square, fen } : null),
          onPieceDragCancel: () => setPick(null),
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

  if (look.coordinates !== "outside") return board;

  // Ranks down the side and files under the board, read from the player's end.
  const files = orientation === "white" ? "abcdefgh" : "hgfedcba";
  const ranks = orientation === "white" ? "87654321" : "12345678";

  return (
    <div className="flex w-full gap-1 sm:gap-1.5">
      <div className="flex flex-col justify-around pb-6 text-[11px] font-bold text-white/80 sm:text-sm">
        {[...ranks].map((rank) => (
          <span key={rank}>{rank}</span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        {board}
        <div className="mt-1 flex justify-around text-[11px] font-bold text-white/80 sm:text-sm">
          {[...files].map((file) => (
            <span key={file}>{file}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
