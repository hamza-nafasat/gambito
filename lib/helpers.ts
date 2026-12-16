import { Chess } from "chess.js";

// Stockfish speaks UCI ("e7e8q"), chess.js wants from/to/promotion.
export function playUciMove(game: Chess, uci: string) {
  return game.move({
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci.slice(4) || undefined,
  });
}

export function uciSquares(uci: string) {
  return { from: uci.slice(0, 2), to: uci.slice(2, 4) };
}

// True when that move is legal and the pawn has to become something, so the
// board can ask which piece instead of assuming a queen.
export function isPromotion(game: Chess, from: string, to: string) {
  return game
    .moves({ verbose: true })
    .some((move) => move.from === from && move.to === to && move.promotion);
}

// Which ply the board shows after stepping through the game, where null is
// the live position: stepping past the last move goes back to it.
export function stepIndex(shown: number, total: number, delta: number) {
  const next = shown + delta;
  return next >= total ? null : Math.max(0, next);
}

const FIGURINES: Record<string, string> = {
  K: "\u2654",
  Q: "\u2655",
  R: "\u2656",
  B: "\u2657",
  N: "\u2658",
};

// "Nf3" becomes "\u2658f3". Pawn moves and castling are left as they are.
export function figurine(san: string) {
  const glyph = FIGURINES[san[0]];
  return glyph ? glyph + san.slice(1) : san;
}

// Players count full moves, chess.js counts halves: ply 0 and 1 are move 1.
export function moveNumber(ply: number) {
  return Math.floor(ply / 2) + 1;
}

// The line's next move for a game that has played `history`,
// or null when the game has left the line. Used for openings and traps.
export function bookMoveAt(line: string[], history: string[]): string | null {
  if (history.length >= line.length) return null;
  const onLine = history.every((san, index) => san === line[index]);
  return onLine ? line[history.length] : null;
}

// ["e4", "e5", "Nf3"] -> [["e4", "e5"], ["Nf3"]] for the PGN-style move list.
export function toMovePairs(history: string[]) {
  const pairs: string[][] = [];
  for (let i = 0; i < history.length; i += 2) {
    pairs.push(history.slice(i, i + 2));
  }
  return pairs;
}

// Square of the king that is to move, for the check highlight.
// The king's square when it is in check, for the glow on the board.
export function checkIn(fen: string) {
  const position = new Chess(fen);
  return position.isCheck() ? kingSquare(position) : null;
}

export function kingSquare(game: Chess) {
  const color = game.turn();
  for (const row of game.board()) {
    for (const piece of row) {
      if (piece && piece.type === "k" && piece.color === color) {
        return piece.square;
      }
    }
  }
  return null;
}

// Where a square sits on the board, as a column and row from the top left.
export function squareAt(square: string, orientation: "white" | "black") {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  return orientation === "white"
    ? { col: file, row: 7 - rank }
    : { col: 7 - file, row: rank };
}

// A move written the way it reads on the board, for a line given in UCI.
export function sanOf(fen: string, uci: string) {
  if (!uci) return "";
  const position = new Chess(fen);
  return playUciMove(position, uci)?.san ?? "";
}

// What the opponent can answer with, once a move has been chosen.
export function repliesTo(fen: string, san: string) {
  const position = new Chess(fen);
  try {
    position.move(san);
  } catch {
    return [];
  }
  return position.moves();
}
