import { Chess } from "chess.js";
import type { Move } from "chess.js";
import type { Score } from "./stockfish";

export type Quality =
  | "brilliant"
  | "best"
  | "excellent"
  | "good"
  | "inaccuracy"
  | "mistake"
  | "blunder";

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 };
const MATE_CP = 10000;

// Win chance given up, in percentage points, from worst to best. Measuring in
// win chance rather than centipawns keeps already-won positions from turning
// every ordinary move into a mistake.
const STEPS: [number, Quality][] = [
  [20, "blunder"],
  [10, "mistake"],
  [5, "inaccuracy"],
  [2, "good"],
  [0.5, "excellent"],
];

function moverChance(score: Score, white: boolean) {
  return white ? winChance(score) : 100 - winChance(score);
}

// The engine's score for a position already assumes best play, so the drop
// between the score before a move and after it is what the move cost.
function loss(before: Score, after: Score, white: boolean) {
  return Math.max(0, moverChance(before, white) - moverChance(after, white));
}

// A sacrifice gives material up and leaves the piece where something cheaper
// can take it. Without the first half an even trade would count.
function isSacrifice(move: Move) {
  const given = VALUE[move.piece] - (move.captured ? VALUE[move.captured] : 0);
  if (given <= 0) return false;

  const replies = new Chess(move.after).moves({ verbose: true });
  return replies.some(
    (reply) => reply.to === move.to && VALUE[reply.piece] < VALUE[move.piece],
  );
}

export function classify(move: Move, before: Score, after: Score): Quality {
  const white = move.color === "w";
  const cost = loss(before, after, white);
  const step = STEPS.find(([limit]) => cost >= limit);
  if (step) return step[1];

  // Only call it brilliant when the sacrifice keeps the game won or level.
  const standing = moverChance(after, white);
  return isSacrifice(move) && standing > 45 ? "brilliant" : "best";
}

export type Mark = { square: string; quality: Quality };

export const QUALITY: Record<Quality, { glyph: string; label: string; color: string }> = {
  brilliant: { glyph: "!!", label: "Brilliant", color: "text-brilliant" },
  best: { glyph: "★", label: "Best move", color: "text-best" },
  excellent: { glyph: "!", label: "Excellent", color: "text-excellent" },
  good: { glyph: "✓", label: "Good", color: "text-good" },
  inaccuracy: { glyph: "?!", label: "Inaccuracy", color: "text-inaccuracy" },
  mistake: { glyph: "?", label: "Mistake", color: "text-mistake" },
  blunder: { glyph: "??", label: "Blunder", color: "text-blunder" },
};

// Win chance for White, 0-100. Lichess' fit of score to real game results.
export function winChance(score: Score) {
  return 100 / (1 + Math.exp(-0.00368208 * score.cp));
}

// A finished game has no engine score, so read the result off the board.
export function terminalScore(fen: string): Score | null {
  const position = new Chess(fen);
  if (position.isCheckmate()) {
    const whiteWon = position.turn() === "b";
    return { cp: whiteWon ? MATE_CP : -MATE_CP, mate: 0 };
  }
  return position.isGameOver() ? { cp: 0, mate: null } : null;
}

export function scoreText(score: Score) {
  if (score.mate === 0) return "#";
  if (score.mate !== null) return `M${Math.abs(score.mate)}`;
  const pawns = score.cp / 100;
  return `${pawns > 0 ? "+" : ""}${pawns.toFixed(1)}`;
}
