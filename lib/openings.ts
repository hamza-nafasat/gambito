import data from "@/data/openings.json";
import stats from "@/data/opening-stats.json";
import core from "@/data/core-lines.json";
import aliasData from "@/data/aliases.json";

export type Opening = {
  id: string;
  eco: string;
  name: string;
  family: string;
  moves: string[];
};

// Openings the ECO list files under a catch-all, which is where people
// actually look for them: the London, the Budapest, the Torre.
const alias = new Map<string, string>();
for (const [family, names] of Object.entries(aliasData as Record<string, string[]>)) {
  for (const name of names) alias.set(name, family);
}

function familyOf(opening: Opening) {
  const sub = opening.name.split(": ")[1]?.split(",")[0] ?? "";
  return alias.get(sub) ?? opening.family;
}

export const openings = (data as Opening[]).map((opening) => ({
  ...opening,
  family: familyOf(opening),
}));

export const families = [...new Set(openings.map((o) => o.family))].sort();

export type Side = "white" | "black";

// Openings Black steers whose name doesn't say so.
const BLACK_LINES = [
  "Benko Gambit",
  "Budapest Gambit",
  "Duras Gambit",
  "Elephant Gambit",
  "Englund Gambit",
  "Latvian Gambit",
];

// Whose opening a family is. The name tells it: an "Attack" is always White's,
// a defence or an Indian is Black's, and anything else is White's.
export function sideOf(family: string): Side {
  const name = family.split(",")[0];
  if (name.includes("Attack")) return "white";
  if (/Defen[cs]e|Countergambit|Indian/.test(name)) return "black";
  return BLACK_LINES.some((line) => name.startsWith(line)) ? "black" : "white";
}

export function familiesFor(side: Side) {
  return families.filter((family) => sideOf(family) === side);
}

const pairs = new Map<string, string[]>();

// The two moves a family is reached by: White's opener and Black's reply.
// Kept once per family, since ranking asks for every one of them.
function openingMoves(family: string) {
  const known = pairs.get(family);
  if (known) return known;

  const counts = new Map<string, number>();
  for (const opening of variationsOf(family)) {
    const key = opening.moves.slice(0, 2).join(" ");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const moves = [...counts].sort((a, b) => b[1] - a[1])[0][0].split(" ");
  pairs.set(family, moves);
  return moves;
}

const shortestLine = new Map<string, string>();

// The move order a family is reached by, so it can be searched for by moves.
export function familyMoves(family: string) {
  const known = shortestLine.get(family);
  if (known) return known;
  const lines = variationsOf(family);
  const line = lines.reduce((best, opening) =>
    opening.moves.length < best.moves.length ? opening : best,
  );
  shortestLine.set(family, line.moves.join(" "));
  return line.moves.join(" ");
}

type Stats = { games: number; score?: number };

const openingStats: Record<string, Stats> = stats;

// How well a side scores in a family in master games, or null when the
// database has too few games to say.
export function strengthOf(family: string, side: Side) {
  const score = openingStats[family]?.score;
  if (score === undefined) return null;
  return side === "white" ? score : 1 - score;
}

// ECO buckets rather than openings anyone sets out to learn: they hold the
// lines that have no name of their own, so they stay pickable but last.
const GENERIC = new Set([
  "King's Pawn Game",
  "Queen's Pawn Game",
  "Indian Defense",
  "King's Knight Opening",
  "Zukertort Opening",
  "Horwitz Defense",
  "East Indian Defense",
  "Slav Indian",
  "Wade Defense",
  "Yusupov-Rubinstein System",
  "Rapport-Jobava System",
  "Hungarian Opening",
  "Mieses Opening",
  "Van Geet Opening",
  "Amar Opening",
  "Queen's Gambit",
]);

export function isGeneric(family: string) {
  return GENERIC.has(family);
}

export type Sort = "played" | "strong";

// Openings ordered by how often masters play them, or by how the side scores
// in them. Given the opponent's opening, lines that answer a different first
// move sink either way, since they can only come up by transposition.
export function ranked(
  list: string[],
  side: Side,
  against: string,
  sort: Sort,
) {
  const opener = against ? openingMoves(against)[0] : "";
  return list
    .map((family) => ({
      family,
      named: !GENERIC.has(family),
      direct: !opener || openingMoves(family)[0] === opener,
      rank:
        sort === "played"
          ? (openingStats[family]?.games ?? 0)
          : (strengthOf(family, side) ?? -1),
    }))
    .sort(
      (a, b) =>
        Number(b.named) - Number(a.named) ||
        Number(b.direct) - Number(a.direct) ||
        b.rank - a.rank ||
        a.family.localeCompare(b.family),
    )
    .map((entry) => entry.family);
}

const coreIds: Record<string, string[]> = core;

// The few lines worth knowing in a family, most played in master games first.
export function coreLines(family: string) {
  return (coreIds[family] ?? [])
    .map(getOpening)
    .filter((opening): opening is Opening => opening !== null);
}

let theory: Set<string> | null = null;

// Every position a named opening passes through, so a move can be recognised
// as theory instead of being scored by the engine.
export function inBook(history: string[]) {
  if (!theory) {
    theory = new Set();
    for (const opening of openings) {
      for (let i = 1; i <= opening.moves.length; i++) {
        theory.add(opening.moves.slice(0, i).join(" "));
      }
    }
  }
  return theory.has(history.join(" "));
}

export function getOpening(id: string) {
  return openings.find((opening) => opening.id === id) ?? null;
}

export function variationsOf(family: string) {
  return openings.filter((opening) => opening.family === family);
}

export function liveLines(family: string, history: string[]) {
  return variationsOf(family).filter(
    (opening) =>
      opening.moves.length > history.length &&
      history.every((san, index) => san === opening.moves[index]),
  );
}

// Coach: the next move of a random line that still fits the game.
export function randomFamilyMove(family: string, history: string[]) {
  const lines = liveLines(family, history);
  if (lines.length === 0) return null;
  const line = lines[Math.floor(Math.random() * lines.length)];
  return { move: line.moves[history.length], name: line.name };
}

// Hint: the most common next move across the family, and a line it comes from.
export function commonFamilyMove(family: string, history: string[]) {
  const lines = liveLines(family, history);
  if (lines.length === 0) return null;

  const counts = new Map<string, number>();
  for (const line of lines) {
    const san = line.moves[history.length];
    counts.set(san, (counts.get(san) ?? 0) + 1);
  }

  const [move] = [...counts].sort((a, b) => b[1] - a[1])[0];
  // The shortest line with that move carries the main name for it.
  const line = lines
    .filter((opening) => opening.moves[history.length] === move)
    .reduce((best, opening) =>
      opening.moves.length < best.moves.length ? opening : best,
    );
  return { move, name: line.name };
}

// The most specific line in the family that the game has played in full.
export function currentVariation(family: string, history: string[]) {
  const played = variationsOf(family).filter((opening) =>
    opening.moves.every((san, index) => san === history[index]),
  );
  if (played.length === 0) return null;
  return played.reduce((best, opening) =>
    opening.moves.length > best.moves.length ? opening : best,
  ).name;
}
