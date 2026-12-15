import type { Learned, Progress } from "./progress";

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

export function dueNow(progress: Progress) {
  const lines = Object.entries(progress.lines);
  // Nothing learned yet, and nothing to ask the clock about: the page is
  // rendered on the server before any of this exists.
  if (lines.length === 0) return [];
  const now = Date.now();
  return lines.filter(([, line]) => line.due <= now).map(([id]) => id);
}
