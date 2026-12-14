import data from "@/data/openings.json";

export type Opening = {
  id: string;
  name: string;
  side: "white" | "black";
  moves: string[];
};

export const openings = data as Opening[];

export function getOpening(id: string) {
  return openings.find((opening) => opening.id === id) ?? null;
}

// The opening's next move for a game that has played `history`,
// or null when the game has left the line.
export function bookMoveAt(line: string[], history: string[]): string | null {
  // TODO(human)
  return null;
}
