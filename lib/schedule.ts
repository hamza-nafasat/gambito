import type { Blunder, Learned, Progress } from "./progress";

const DAY = 24 * 60 * 60 * 1000;
// How long a line rests before it comes back, growing with each clean recall.
const STEPS = [1, 3, 7, 21, 60];

function dueIn(streak: number) {
  return Date.now() + STEPS[Math.min(streak, STEPS.length - 1)] * DAY;
}

// Finishing a line with help on marks it learned but keeps it in the short
// cycle. Only a clean recall pushes it further out.
export function afterLesson(
  current: Learned | undefined,
  clean: boolean,
): Learned {
  if (!clean) return { streak: 0, due: dueIn(0) };
  const streak = (current?.streak ?? 0) + 1;
  return { streak, due: dueIn(streak) };
}

// Recalls needed before a mistake is counted as learned and leaves the deck.
const MASTERED = 5;

// A mistake after you have answered it: pushed further out when you found the
// move, back to tomorrow when you did not. Null once it is learned for good.
export function afterMistake(blunder: Blunder, clean: boolean): Blunder | null {
  const next = afterLesson(blunder, clean);
  if (next.streak >= MASTERED) return null;
  return { ...blunder, ...next };
}

export function dueMistakes(progress: Progress) {
  // Nothing to ask the clock about: the page is rendered on the server before
  // any of this exists.
  if (progress.mistakes.length === 0) return [];
  const now = Date.now();
  return progress.mistakes.filter((blunder) => blunder.due <= now);
}

export function dueNow(progress: Progress) {
  const lines = Object.entries(progress.lines);
  // Nothing learned yet, and nothing to ask the clock about: the page is
  // rendered on the server before any of this exists.
  if (lines.length === 0) return [];
  const now = Date.now();
  return lines.filter(([, line]) => line.due <= now).map(([id]) => id);
}
