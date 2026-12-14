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
    ...new Set(liveLines(family, history).map((line) => line.moves[history.length])),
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

// True when the game has played a book line all the way to its end, as opposed
// to simply having wandered off it.
export function lineComplete(
  family: string,
  variationId: string,
  history: string[],
) {
  const opening = getOpening(variationId);
  if (opening) return opening.moves.every((san, index) => san === history[index]);
  if (!family) return false;
  return variationsOf(family).some((line) =>
    line.moves.every((san, index) => san === history[index]),
  );
}
