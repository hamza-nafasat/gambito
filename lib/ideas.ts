import data from "@/data/ideas.json";

export type Idea = { idea: string; plan: string };

const ideas = data as Record<string, Idea>;

// What an opening is trying to do. Families named after a variation, like
// "King's Indian Attack, with Bf5", share the idea of the opening they are in.
export function ideaFor(family: string): Idea | null {
  if (!family) return null;
  return ideas[family] ?? ideas[family.split(",")[0]] ?? null;
}
