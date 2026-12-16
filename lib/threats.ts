import { Chess } from "chess.js";
import { playUciMove } from "./helpers";
import { PATTERNS, pickRated, type Puzzle } from "./puzzles";

// The blow the opponent is about to land: the position just before it, and
// the square it falls on. Seeing this coming is what stops it, and a puzzle
// line already holds one, so no new positions are needed.
export type Threat = {
  fen: string;
  uci: string;
  san: string;
  rating: number;
};

export function threatFrom(puzzle: Puzzle): Threat | null {
  const line = puzzle.moves.split(" ");
  if (line.length < 2) return null;

  const game = new Chess(puzzle.fen);
  if (!playUciMove(game, line[0])) return null;

  const after = new Chess(game.fen());
  const blow = playUciMove(after, line[1]);
  if (!blow) return null;

  return {
    fen: game.fen(),
    uci: line[1],
    san: blow.san,
    rating: puzzle.rating,
  };
}

// A threat at the player's level, drawn from any motif at all, since half the
// skill is not being told what is coming. Some lines are too short to hold
// one, so it keeps looking.
export function pickThreat(rating: number, seen: string[]) {
  for (let tries = 0; tries < 10; tries++) {
    const motif = PATTERNS[Math.floor(Math.random() * PATTERNS.length)].id;
    const puzzle = pickRated(motif, rating, seen);
    const threat = puzzle ? threatFrom(puzzle) : null;
    if (threat) return threat;
  }
  return null;
}
