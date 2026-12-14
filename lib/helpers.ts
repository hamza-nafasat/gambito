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

// ["e4", "e5", "Nf3"] -> [["e4", "e5"], ["Nf3"]] for the PGN-style move list.
export function toMovePairs(history: string[]) {
  const pairs: string[][] = [];
  for (let i = 0; i < history.length; i += 2) {
    pairs.push(history.slice(i, i + 2));
  }
  return pairs;
}
