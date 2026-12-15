import data from "@/data/tree.json";
import { isGeneric, openings } from "./openings";

// How often masters play each reply in a position, with the opening it leads
// to. Only the busy part of the tree is kept, so it stops once a line gets
// specific enough to pick from the variation list instead.
export type Branch = { san: string; share: number; family: string };

const nodes = data as Record<string, { san: string; share: number }[]>;

export function branches(history: string[]): Branch[] {
  const node = nodes[history.join(" ")] ?? [];
  return node.map((move) => ({
    ...move,
    family: familyAt([...history, move.san]),
  }));
}

// A move order counts as an opening once nearly everything that follows it
// belongs to the same family, even where the list has no entry that short:
// 1.e4 e6 is the French although its own lines all start a move later.
const MOSTLY = 0.6;

function leadsTo(history: string[]) {
  const ahead = openings.filter(
    (opening) =>
      opening.moves.length > history.length &&
      history.every((san, index) => san === opening.moves[index]),
  );
  if (ahead.length === 0) return "";

  const counts = new Map<string, number>();
  for (const opening of ahead) {
    counts.set(opening.family, (counts.get(opening.family) ?? 0) + 1);
  }
  const [family, count] = [...counts].sort((a, b) => b[1] - a[1])[0];
  const mostly = count / ahead.length >= MOSTLY;
  return mostly && !isGeneric(family) ? family : "";
}

// The opening a line has reached, once the moves spell one out.
export function familyAt(history: string[]) {
  const named = openings.filter(
    (opening) =>
      opening.moves.length <= history.length &&
      opening.moves.every((san, index) => san === history[index]),
  );
  const exact = named.length
    ? named.reduce((best, opening) =>
        opening.moves.length > best.moves.length ? opening : best,
      ).family
    : "";
  if (exact && !isGeneric(exact)) return exact;
  return leadsTo(history) || exact;
}

// ECO buckets are a fair label for a line but not an opening to go and learn.
export function pickable(family: string) {
  return Boolean(family) && !isGeneric(family);
}
