import type { Chess } from "chess.js";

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
