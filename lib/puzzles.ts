import data from "@/data/patterns.json";

// A puzzle from the Lichess database: the first move of `moves` is the
// opponent's blunder, played for you, and the rest is the answer.
export type Puzzle = { fen: string; moves: string; rating: number };
export type Band = "easy" | "medium" | "hard";

const puzzles = data as Record<string, Puzzle[]>;

export type Pattern = { id: string; name: string; group: string };

// The motifs on offer, grouped the way they are usually taught.
export const PATTERNS: Pattern[] = [
  { id: "fork", name: "Fork", group: "Tactics" },
  { id: "pin", name: "Pin", group: "Tactics" },
  { id: "skewer", name: "Skewer", group: "Tactics" },
  { id: "discoveredAttack", name: "Discovered attack", group: "Tactics" },
  { id: "doubleCheck", name: "Double check", group: "Tactics" },
  { id: "xRayAttack", name: "X-ray attack", group: "Tactics" },
  { id: "deflection", name: "Deflection", group: "Tactics" },
  { id: "attraction", name: "Attraction", group: "Tactics" },
  { id: "interference", name: "Interference", group: "Tactics" },
  { id: "clearance", name: "Clearance", group: "Tactics" },
  { id: "capturingDefender", name: "Take the defender", group: "Tactics" },
  { id: "trappedPiece", name: "Trapped piece", group: "Tactics" },
  { id: "hangingPiece", name: "Hanging piece", group: "Tactics" },
  { id: "intermezzo", name: "In-between move", group: "Tactics" },
  { id: "sacrifice", name: "Sacrifice", group: "Tactics" },
  { id: "quietMove", name: "Quiet move", group: "Tactics" },
  { id: "backRankMate", name: "Back-rank mate", group: "Mates" },
  { id: "smotheredMate", name: "Smothered mate", group: "Mates" },
  { id: "anastasiaMate", name: "Anastasia's mate", group: "Mates" },
  { id: "arabianMate", name: "Arabian mate", group: "Mates" },
  { id: "bodenMate", name: "Boden's mate", group: "Mates" },
  { id: "dovetailMate", name: "Dovetail mate", group: "Mates" },
  { id: "hookMate", name: "Hook mate", group: "Mates" },
  { id: "doubleBishopMate", name: "Two bishops mate", group: "Mates" },
  { id: "mateIn1", name: "Mate in one", group: "Mates" },
  { id: "mateIn2", name: "Mate in two", group: "Mates" },
  { id: "mateIn3", name: "Mate in three", group: "Mates" },
  { id: "advancedPawn", name: "Advanced pawn", group: "Endgames" },
  { id: "underPromotion", name: "Underpromotion", group: "Endgames" },
  { id: "enPassant", name: "En passant", group: "Endgames" },
  { id: "zugzwang", name: "Zugzwang", group: "Endgames" },
  { id: "pawnEndgame", name: "Pawn endings", group: "Endgames" },
  { id: "rookEndgame", name: "Rook endings", group: "Endgames" },
  { id: "queenEndgame", name: "Queen endings", group: "Endgames" },
  { id: "bishopEndgame", name: "Bishop endings", group: "Endgames" },
  { id: "knightEndgame", name: "Knight endings", group: "Endgames" },
  { id: "queenRookEndgame", name: "Queen and rook endings", group: "Endgames" },
];

export function patternName(id: string) {
  return PATTERNS.find((pattern) => pattern.id === id)?.name ?? id;
}

const BANDS: Record<Band, [number, number]> = {
  easy: [0, 1200],
  medium: [1201, 1800],
  hard: [1801, 9999],
};

export function puzzlesFor(id: string, band: Band) {
  const [low, high] = BANDS[band];
  return (puzzles[id] ?? []).filter(
    (puzzle) => puzzle.rating >= low && puzzle.rating <= high,
  );
}

// A puzzle of that motif, keeping away from the ones already seen until the
// band runs out of fresh ones.
export function pickPuzzle(id: string, band: Band, seen: string[]) {
  const list = puzzlesFor(id, band);
  const fresh = list.filter((puzzle) => !seen.includes(puzzle.fen));
  const from = fresh.length > 0 ? fresh : list;
  return from[Math.floor(Math.random() * from.length)] ?? null;
}

// Every motif with a puzzle in that band, for the picker.
export function patternsIn(band: Band) {
  return PATTERNS.filter((pattern) => puzzlesFor(pattern.id, band).length > 0);
}
