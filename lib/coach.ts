import data from "@/data/coaching.json";

// A move club players choose in a position instead of the book move: how
// often they play it, how much of the game it gives away, and the answer to
// it. The review panel keeps its own idea of a mistake, so this is not one.
export type Alternative = {
  san: string;
  club: number;
  master: number;
  lost: number;
  reply: string | null;
};

type Entry = {
  best: string | null;
  notes: Record<string, string>;
  alts?: Alternative[];
};

const coaching = data as Record<string, Entry>;

// Positions are keyed without the move counters, so the same position reached
// by a different move order still matches.
function keyOf(fen: string) {
  return fen.split(" ").slice(0, 4).join(" ");
}

function entryAt(fen: string) {
  return coaching[keyOf(fen)] ?? null;
}

// A move is only a mistake when it costs real ground and masters stay away
// from it. The engine disliking an ordinary move by a few points means
// nothing: half the openings people play are a little worse by the engine.
const COSTLY = 10;
const RARE = 5;

function mistakesAt(fen: string) {
  const alts = entryAt(fen)?.alts ?? [];
  return alts.filter((alt) => alt.lost >= COSTLY && alt.master < RARE);
}

// One sentence on what a move does, for the move the lesson just played.
export function noteFor(fen: string, san: string) {
  return entryAt(fen)?.notes[san] ?? "";
}

// The known mistake a move is, if club players make it here often enough to
// have been looked at.
export function mistakeFor(fen: string, san: string) {
  return mistakesAt(fen).find((alt) => alt.san === san) ?? null;
}

// Enough players have to choose a move for it to be worth knowing.
const COMMON = 10;

// What club players often play here instead of the book move. It need not be
// bad: meeting a line you were not taught is the harder half of an opening.
export function deviationAt(fen: string) {
  const alts = entryAt(fen)?.alts ?? [];
  return (
    alts
      .filter((alt) => alt.club >= COMMON && alt.reply)
      .sort((a, b) => b.club - a.club)[0] ?? null
  );
}

// The trap in a position: the losing move most people reach for.
export function trapAt(fen: string) {
  const worst = mistakesAt(fen)
    .filter((alt) => alt.club >= COMMON)
    .sort((a, b) => b.lost - a.lost)[0];
  return worst ?? null;
}
