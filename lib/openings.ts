import data from "@/data/openings.json";
import replies from "@/data/reply-scores.json";

export type Opening = {
  id: string;
  eco: string;
  name: string;
  family: string;
  moves: string[];
};

export const openings = data as Opening[];

export const families = [...new Set(openings.map((o) => o.family))].sort();

export type Side = "white" | "black";

// Openings Black steers whose name doesn't say so.
const BLACK_LINES = [
  "Benko Gambit",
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

const scores: Record<string, Record<string, number>> = replies;

// Defences ordered by how Black scores against an opening, best first. Ones
// that answer a different first move can only come up by transposition, so
// they sit below; replies the masters database barely has come last.
export function rankedAgainst(list: string[], whiteFamily: string) {
  if (!whiteFamily) return list;
  const [opener] = openingMoves(whiteFamily);
  const table = scores[opener] ?? {};
  return list
    .map((family) => {
      const [white, reply] = openingMoves(family);
      return {
        family,
        direct: white === opener,
        score: table[reply] ?? 0,
      };
    })
    .sort(
      (a, b) =>
        Number(b.direct) - Number(a.direct) ||
        b.score - a.score ||
        a.family.localeCompare(b.family),
    )
    .map((entry) => entry.family);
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

// Family lines that still agree with the game and have a move left to play.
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
