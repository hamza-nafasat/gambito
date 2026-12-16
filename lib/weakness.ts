import type { Progress } from "./progress";
import { PATTERNS } from "./puzzles";

export type Weakness = { motif: string; name: string; count: number };

// The ideas that keep costing the player, worst first. Counted for all time,
// so clearing the practice deck does not hide a habit.
export function weaknesses(progress: Progress): Weakness[] {
  return Object.entries(progress.missed)
    .map(([motif, count]) => ({
      motif,
      count,
      name: PATTERNS.find((pattern) => pattern.id === motif)?.name ?? "",
    }))
    .filter((entry) => entry.name !== "" && entry.count > 1)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
}
