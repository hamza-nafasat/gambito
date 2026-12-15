import { bookMoveAt } from "./helpers";
import { lessonById, lessonsFor } from "./lessons";
import {
  getOpening,
  liveLines,
  randomFamilyMove,
  variationsOf,
} from "./openings";

// Picked in place of a variation to roam the whole family instead of
// following one line.
export const ANY = "any";

// The line a lesson follows: the chosen variation, or the family's main line
// when none was picked, so the same lesson repeats the same way.
function lessonLine(family: string, variationId: string) {
  if (variationId === ANY) return null;
  const lesson = lessonById(variationId);
  if (lesson) return lesson;

  const opening = getOpening(variationId);
  if (!opening) return lessonsFor(family)[0] ?? null;
  // Most entries in the opening list stop at the move that earns the name,
  // which teaches nothing. Carry on down the lesson that runs through it.
  const deeper = lessonsFor(family).find(
    (line) =>
      line.moves.length > opening.moves.length &&
      opening.moves.every((san, index) => san === line.moves[index]),
  );
  return deeper ?? opening;
}

// Every book move that counts as correct right now: one for a fixed line, or
// all branches when the whole family is in play.
export function expectedMoves(
  family: string,
  variationId: string,
  history: string[],
) {
  const line = lessonLine(family, variationId);
  if (line) {
    const move = bookMoveAt(line.moves, history);
    return move ? [move] : [];
  }
  if (!family) return [];

  // The whole family is in play, so every branch still alive counts. The ones
  // more lines run through come first, which is the closest thing to a main
  // line when no line was picked.
  const counts = new Map<string, number>();
  for (const line of liveLines(family, history)) {
    const san = line.moves[history.length];
    counts.set(san, (counts.get(san) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]).map(([san]) => san);
}

// The coach's reply in a lesson: the line's next move, or any branch of the
// family when no line was picked.
export function learnMove(
  family: string,
  variationId: string,
  history: string[],
) {
  if (variationId === ANY) return randomFamilyMove(family, history);
  const [move] = expectedMoves(family, variationId, history);
  return move ? { move, name: "" } : null;
}

// Length of the line being learned, so progress has a total to count towards.
export function lineLength(
  family: string,
  variationId: string,
  history: string[],
) {
  const line = lessonLine(family, variationId);
  if (line) return line.moves.length;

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
  const played = (opening: { moves: string[] }) =>
    opening.moves.every((san, index) => san === history[index]);

  const line = lessonLine(family, variationId);
  if (line) return played(line) ? line : null;
  if (!family) return null;

  const done = variationsOf(family).filter(played);
  if (done.length === 0) return null;
  // The longest match is the most specific line the game finished.
  return done.reduce((best, opening) =>
    opening.moves.length > best.moves.length ? opening : best,
  );
}

export function lineComplete(
  family: string,
  variationId: string,
  history: string[],
) {
  return completedLine(family, variationId, history) !== null;
}
