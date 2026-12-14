import data from "@/data/openings.json";

export type Opening = {
  id: string;
  eco: string;
  name: string;
  family: string;
  moves: string[];
};

export const openings = data as Opening[];

export function getOpening(id: string) {
  return openings.find((opening) => opening.id === id) ?? null;
}
