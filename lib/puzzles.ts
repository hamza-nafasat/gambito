import patternData from "@/data/patterns.json";
import sacrificeData from "@/data/sacrifices.json";

// A puzzle from the Lichess database: the first move of `moves` is the
// opponent's blunder, played for you, and the rest is the answer.
export type Puzzle = { fen: string; moves: string; rating: number };
export type Band = "level" | "easy" | "medium" | "hard";

const puzzles = { ...patternData, ...sacrificeData } as Record<
  string,
  Puzzle[]
>;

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

// Giving material away on purpose: what you part with, and what it buys.
export type Sacrifice = { id: string; name: string; note: string };

export const SACRIFICES: Sacrifice[] = [
  {
    id: "queenSac",
    name: "Queen sacrifice",
    note: "Hand over the queen when the forced line brings back more than it costs.",
  },
  {
    id: "rookSac",
    name: "Rook sacrifice",
    note: "A rook for the lines and squares that tear the king's cover open.",
  },
  {
    id: "exchangeSac",
    name: "Exchange sacrifice",
    note: "Rook for a bishop or knight, paid back in squares and activity.",
  },
  {
    id: "minorSac",
    name: "Bishop or knight sacrifice",
    note: "A piece for an attack the defence has no time to answer.",
  },
  {
    id: "pawnSac",
    name: "Pawn sacrifice",
    note: "A pawn for a file, a diagonal or the tempo that decides it.",
  },
  {
    id: "sacMate",
    name: "Sacrifice for mate",
    note: "Material stops counting once the mate is forced.",
  },
  {
    id: "sacAttraction",
    name: "Drag the king out",
    note: "Offer a piece to pull the king onto a square where it is lost.",
  },
  {
    id: "sacDeflection",
    name: "Pull the defender away",
    note: "Offer material to the piece holding the defence together.",
  },
  {
    id: "sacClearance",
    name: "Clear the way",
    note: "Give a piece away so the line or square behind it opens.",
  },
  {
    id: "sacInterference",
    name: "Cut the defence",
    note: "Drop a piece in the defender's path, free to be taken.",
  },
  {
    id: "sacPromotion",
    name: "Clear a path for the pawn",
    note: "Pay with a piece so the pawn goes through and queens.",
  },
  {
    id: "sacF7",
    name: "Strike at f7",
    note: "The classic blow at the weakest square around an uncastled king.",
  },
  {
    id: "sacKingside",
    name: "Kingside attack",
    note: "Rip the cover off the king and bring everything to it.",
  },
];

export function patternName(id: string) {
  if (id === ANY_SACRIFICE) return "Random sacrifice";
  const pattern = PATTERNS.find((entry) => entry.id === id);
  if (pattern) return pattern.name;
  return SACRIFICES.find((entry) => entry.id === id)?.name ?? id;
}

// Any sacrifice at all, for when you would rather not know which is coming.
export const ANY_SACRIFICE = "anySac";

export function sacrificeNote(id: string) {
  if (id === ANY_SACRIFICE) {
    return "A mix of every kind of sacrifice. You will not be told which one it is.";
  }
  return SACRIFICES.find((entry) => entry.id === id)?.note ?? "";
}

const BANDS: Record<Band, [number, number]> = {
  level: [0, 9999],
  easy: [0, 1200],
  medium: [1201, 1800],
  hard: [1801, 9999],
};

export function puzzlesFor(id: string, band: Band) {
  const [low, high] = BANDS[band];
  const list =
    id === ANY_SACRIFICE
      ? SACRIFICES.flatMap((entry) => puzzles[entry.id] ?? [])
      : (puzzles[id] ?? []);
  return list.filter((puzzle) => puzzle.rating >= low && puzzle.rating <= high);
}

// A puzzle of that motif, keeping away from the ones already seen until the
// band runs out of fresh ones.
export function pickPuzzle(id: string, band: Band, seen: string[]) {
  const list = puzzlesFor(id, band);
  const fresh = list.filter((puzzle) => !seen.includes(puzzle.fen));
  const from = fresh.length > 0 ? fresh : list;
  return from[Math.floor(Math.random() * from.length)] ?? null;
}

// A puzzle close to the player's rating, widening the window until one turns
// up. Keeping it near the rating is what makes practice follow the player.
export function pickRated(id: string, rating: number, seen: string[]) {
  const list = puzzlesFor(id, "level");
  for (let span = 150; span <= 1200; span += 150) {
    const near = list.filter(
      (puzzle) => Math.abs(puzzle.rating - rating) <= span,
    );
    const fresh = near.filter((puzzle) => !seen.includes(puzzle.fen));
    const from = fresh.length > 0 ? fresh : near;
    if (from.length > 0) return from[Math.floor(Math.random() * from.length)];
  }
  return pickPuzzle(id, "level", seen);
}

// Every motif with a puzzle in that band, for the picker.
export function patternsIn(band: Band) {
  return PATTERNS.filter((pattern) => puzzlesFor(pattern.id, band).length > 0);
}

export function sacrificesIn(band: Band) {
  const picked = SACRIFICES.filter(
    (entry) => puzzlesFor(entry.id, band).length > 0,
  );
  if (picked.length === 0) return picked;
  return [
    { id: ANY_SACRIFICE, name: "Random", note: sacrificeNote(ANY_SACRIFICE) },
    ...picked,
  ];
}
