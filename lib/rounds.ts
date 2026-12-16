import { drillById, pickStart } from "./drills";
import { pickPuzzle, pickRated, type Band, type Puzzle } from "./puzzles";
import { pickThreat, type Threat } from "./threats";

export type Kind = "patterns" | "technique" | "sacrifice" | "threats";

// Where a round starts: the position, what is being asked of it, and how the
// board should be set up.
export type Round = {
  fen: string;
  puzzle: Puzzle | null;
  threat: Threat | null;
  step: number;
  budget: number;
  mate: number | null;
  orientation: "white" | "black";
};

// The board faces the side that has to find something, which is never the
// side whose move is already written into the position.
function facing(fen: string) {
  return fen.split(" ")[1] === "w" ? "black" : "white";
}

export function pickRound(
  kind: Kind,
  pattern: string,
  drill: string,
  band: Band,
  rating: number,
  seen: string[],
): Round | null {
  if (kind === "threats") {
    const threat = pickThreat(rating, seen);
    if (!threat) return null;
    return {
      fen: threat.fen,
      puzzle: null,
      threat,
      // The answer is their move, so the round opens on it.
      step: 1,
      budget: 0,
      mate: null,
      orientation: facing(threat.fen),
    };
  }

  if (kind !== "technique") {
    const puzzle =
      band === "level"
        ? pickRated(pattern, rating, seen)
        : pickPuzzle(pattern, band, seen);
    if (!puzzle) return null;
    return {
      fen: puzzle.fen,
      puzzle,
      threat: null,
      step: 0,
      budget: 0,
      mate: null,
      orientation: facing(puzzle.fen),
    };
  }

  const start = pickStart(drill, seen);
  if (!start) return null;
  return {
    fen: start.fen,
    puzzle: null,
    threat: null,
    step: 0,
    budget: drillById(drill)?.budget ?? 0,
    mate: start.mate,
    orientation: "white",
  };
}
