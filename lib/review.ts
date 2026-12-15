import { Chess } from "chess.js";
import type { Move } from "chess.js";
import type { Analysis, Score } from "./stockfish";

export type Quality =
  | "brilliant"
  | "great"
  | "book"
  | "best"
  | "excellent"
  | "good"
  | "inaccuracy"
  | "mistake"
  | "miss"
  | "blunder";

export type Mark = { from: string; to: string; quality: Quality };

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
];

// A move is only a find if the runner-up is this much worse.
const ONLY_MOVE_GAP = 15;
// Theory that costs this much is not theory worth trusting.
const BOOK_LIMIT = 10;
// Above this the game is decided and the gap stops meaning anything.
const DECIDED = 92;
// Below this the mover has nothing left to miss.
const WINNING = 85;

function moverChance(score: Score, white: boolean) {
  return white ? winChance(score) : 100 - winChance(score);
}

function uci(move: Move) {
  return move.from + move.to + (move.promotion ?? "");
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

// The one move that holds the position, rather than one of several good ones.
function onlyMove(before: Analysis, white: boolean) {
  if (!before.second) return false;
  const chance = moverChance(before.score, white);
  if (chance > DECIDED) return false;
  return chance - moverChance(before.second, white) >= ONLY_MOVE_GAP;
}

// Win chance a move gave away, in percentage points. The engine's score for a
// position already assumes best play, so the drop either side of a move is
// what the move cost.
export function lostChance(move: Move, before: Analysis, after: Analysis) {
  const white = move.color === "w";
  return Math.max(
    0,
    moverChance(before.score, white) - moverChance(after.score, white),
  );
}

// Lichess' curve from win chance lost to an accuracy score out of 100.
export function moveAccuracy(lost: number) {
  const value = 103.1668 * Math.exp(-0.04354 * lost) - 3.1669;
  return Math.max(0, Math.min(100, value));
}

export function classify(
  move: Move,
  before: Analysis,
  after: Analysis,
  book: boolean,
): Quality {
  const white = move.color === "w";
  const chanceAfter = moverChance(after.score, white);
  const lost = moverChance(before.score, white) - chanceAfter;

  // The opening list holds plenty of bad gambits, so a move only keeps the
  // book label while it holds up. Otherwise it is judged like any other move.
  if (book && lost < BOOK_LIMIT) return "book";

  // The engine's score for a position already assumes best play, so the drop
  // either side of a move is what the move cost.
  if (uci(move) === before.best) {
    if (isSacrifice(move) && chanceAfter > 45) return "brilliant";
    if (onlyMove(before, white)) return "great";
    return "best";
  }

  // Letting a won game slip reads differently from going wrong in a level one.
  // Still losing badly after it is a blunder, not a missed win.
  const hadWin = moverChance(before.score, white) >= WINNING;
  if (hadWin && lost >= 10 && chanceAfter >= 25) return "miss";

  const step = STEPS.find(([limit]) => lost >= limit);
  return step ? step[1] : "excellent";
}

export const QUALITY: Record<Quality, { label: string; color: string }> = {
  brilliant: { label: "Brilliant", color: "text-brilliant" },
  great: { label: "Great", color: "text-great" },
  book: { label: "Book", color: "text-book" },
  best: { label: "Best move", color: "text-best" },
  excellent: { label: "Excellent", color: "text-excellent" },
  good: { label: "Good", color: "text-good" },
  inaccuracy: { label: "Inaccuracy", color: "text-inaccuracy" },
  mistake: { label: "Mistake", color: "text-mistake" },
  miss: { label: "Miss", color: "text-miss" },
  blunder: { label: "Blunder", color: "text-blunder" },
};

// A finished game has no engine score, so read the result off the board.
export type Suggestion = { san: string; quality: Quality };

// The engine's top moves in a position, each labelled the way it would be if
// the player chose it.
export function suggestions(fen: string, before: Analysis): Suggestion[] {
  const position = new Chess(fen);

  return before.lines.map((line) => {
    const move = position.move({
      from: line.uci.slice(0, 2),
      to: line.uci.slice(2, 4),
      promotion: line.uci.slice(4) || undefined,
    });
    position.undo();
    const after = { score: line.score, best: "", second: null, lines: [] };
    return { san: move.san, quality: classify(move, before, after, false) };
  });
}

// Moves in the order the engine ranks them, best first. Anything it did not
// rate highly enough to report keeps its place at the back.
export function engineOrder(
  fen: string,
  sans: string[],
  analysis: Analysis | null,
) {
  if (!analysis) return sans;

  const position = new Chess(fen);
  const rank = new Map<string, number>();
  analysis.lines.forEach((line, index) => {
    try {
      const move = position.move({
        from: line.uci.slice(0, 2),
        to: line.uci.slice(2, 4),
        promotion: line.uci.slice(4) || undefined,
      });
      position.undo();
      rank.set(move.san, index);
    } catch {
      // Not a legal move in this position, so it ranks nothing.
    }
  });

  const last = analysis.lines.length;
  return [...sans].sort(
    (a, b) => (rank.get(a) ?? last) - (rank.get(b) ?? last),
  );
}

export function terminalScore(fen: string): Analysis | null {
  const position = new Chess(fen);
  let score: Score | null = null;

  if (position.isCheckmate()) {
    score =
      position.turn() === "b"
        ? { cp: MATE_CP, mate: 0 }
        : { cp: -MATE_CP, mate: 0 };
  } else if (position.isGameOver()) {
    score = { cp: 0, mate: null };
  }
  return score ? { score, best: "", second: null, lines: [] } : null;
}

// Win chance for White, 0-100. Lichess' fit of score to real game results.
export function winChance(score: Score) {
  return 100 / (1 + Math.exp(-0.00368208 * score.cp));
}

export function scoreText(score: Score) {
  if (score.mate === 0) return "#";
  if (score.mate !== null) return `M${Math.abs(score.mate)}`;
  const pawns = score.cp / 100;
  return `${pawns > 0 ? "+" : ""}${pawns.toFixed(1)}`;
}
