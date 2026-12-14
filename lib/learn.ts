import { bookMoveAt } from "./helpers";
import { getOpening, liveLines, variationsOf } from "./openings";

// Every book move that counts as correct right now: one for a chosen variation,
// or all branches when the whole family is in play.
export function expectedMoves(
  family: string,
  variationId: string,
  history: string[],
) {
  const opening = getOpening(variationId);
  if (opening) {
    const move = bookMoveAt(opening.moves, history);
    return move ? [move] : [];
  }
  if (!family) return [];
  return [
    ...new Set(
      liveLines(family, history).map((line) => line.moves[history.length]),
    ),
  ];
}

// Length of the line being learned, so progress has a total to count towards.
export function lineLength(
  family: string,
  variationId: string,
  history: string[],
) {
  const opening = getOpening(variationId);
  if (opening) return opening.moves.length;

  const lines = liveLines(family, history);
  if (lines.length === 0) return history.length;
  return Math.max(...lines.map((line) => line.moves.length));
}

// The line the game has just played in full, or null if it wandered off book.
// Progress records the id; the Learn panel only needs to know there was one.
export function completedLine(
  family: string,
  variationId: string,
  history: string[],
) {
  const played = (line: { moves: string[] }) =>
    line.moves.every((san, index) => san === history[index]);

  const opening = getOpening(variationId);
  if (opening) return played(opening) ? opening : null;
  if (!family) return null;

  const done = variationsOf(family).filter(played);
  if (done.length === 0) return null;
  // The longest match is the most specific line the game finished.
  return done.reduce((best, line) =>
    line.moves.length > best.moves.length ? line : best,
  );
}

export function lineComplete(
  family: string,
  variationId: string,
  history: string[],
) {
  return completedLine(family, variationId, history) !== null;
}
