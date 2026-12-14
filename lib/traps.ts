import data from "@/data/traps.json";
import { bookMoveAt } from "./helpers";

export type Trap = {
  id: string;
  name: string;
  opening: string;
  side: "white" | "black";
  moves: string[];
  keyMove: string;
  note: string;
};

export const traps = data as Trap[];

// Traps this side can spring, narrowed to one opening when a family is chosen.
export function trapsFor(side: "white" | "black", family: string) {
  return traps.filter(
    (trap) => trap.side === side && (!family || trap.opening === family),
  );
}

export function getTrap(id: string) {
  return traps.find((trap) => trap.id === id) ?? null;
}

// "following" while the game is still on the line, "sprung" once the key move
// has been played, "left" as soon as someone deviates. Sprung is checked first
// so it sticks after the line runs out and Stockfish takes over.
export function trapStatus(trap: Trap, history: string[]) {
  const keyIndex = trap.moves.indexOf(trap.keyMove);
  const reachedKey = trap.moves
    .slice(0, keyIndex + 1)
    .every((san, index) => san === history[index]);

  if (reachedKey) return "sprung";
  if (history.some((san, index) => san !== trap.moves[index])) return "left";
  return "following";
}

export function trapMessage(
  trap: Trap,
  history: string[],
  playerIsTrapper: boolean,
) {
  const status = trapStatus(trap, history);
  if (status === "sprung") {
    return playerIsTrapper ? "Trap set!" : "You fell into the trap.";
  }
  if (status === "left") {
    return playerIsTrapper ? "Out of book" : "You escaped!";
  }
  return bookMoveAt(trap.moves, history) ? "" : "Out of book";
}
