import { Chess } from "chess.js";
import type { Square } from "chess.js";
import data from "@/data/drills.json";
import type { Score } from "./stockfish";

// A verified won position to convert. White is always the winning side, so
// every drill is played from White's point of view.
export type Start = { fen: string; mate: number | null };
// Mating drills are judged by the box around the king; pawn endings by
// whether the win is still there at all.
export type Drill = {
  name: string;
  kind: "mate" | "pawn";
  budget: number;
  starts: Start[];
};

const drills = data as Record<string, Drill>;

export const DRILLS = Object.entries(drills).map(([id, drill]) => ({
  id,
  name: drill.name,
}));

export function drillById(id: string): Drill | null {
  return drills[id] ?? null;
}

export function pickStart(id: string, seen: string[]) {
  const starts = drills[id]?.starts ?? [];
  const fresh = starts.filter((start) => !seen.includes(start.fen));
  const from = fresh.length > 0 ? fresh : starts;
  return from[Math.floor(Math.random() * from.length)] ?? null;
}

const FILES = "abcdefgh";

function neighbours(square: string) {
  const file = FILES.indexOf(square[0]);
  const rank = Number(square[1]);
  const out: string[] = [];
  for (const dx of [-1, 0, 1]) {
    for (const dy of [-1, 0, 1]) {
      if (dx === 0 && dy === 0) continue;
      const x = file + dx;
      const y = rank + dy;
      if (x >= 0 && x < 8 && y >= 1 && y <= 8) out.push(`${FILES[x]}${y}`);
    }
  }
  return out;
}

// How much room the defending king has left: the squares it can still walk to
// without stepping into check. Shrinking that is the whole technique.
export function kingRoom(fen: string) {
  const game = new Chess(fen);
  const king = game
    .board()
    .flat()
    .find((piece) => piece && piece.color === "b" && piece.type === "k");
  if (!king) return 0;

  const seen = new Set([king.square as string]);
  const queue = [king.square as string];
  while (queue.length > 0) {
    const square = queue.shift() as string;
    for (const next of neighbours(square)) {
      if (seen.has(next)) continue;
      if (game.get(next as Square)) continue;
      if (game.isAttacked(next as Square, "w")) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return seen.size;
}

// White's men besides the king: the drill is over if the one doing the mating
// gets taken.
export function mating(fen: string) {
  return new Chess(fen)
    .board()
    .flat()
    .filter((piece) => piece && piece.color === "w" && piece.type !== "k").length;
}

export type Verdict = { text: string; tone: "good" | "bad" | "note" };

// A pawn ending is won or it is drawn, and that is the only thing the moves
// can change. Shrinking a box means nothing here.
export function pawnVerdict(before: Score | null, after: Score): Verdict {
  const winning = after.mate !== null || after.cp >= 200;
  if (!winning) {
    return { text: "That lets the win go. It is only a draw now.", tone: "bad" };
  }
  const closer =
    before?.mate != null &&
    after.mate != null &&
    after.mate > 0 &&
    after.mate < before.mate;
  if (closer) return { text: "Good. That is a move nearer.", tone: "good" };
  return { text: "Still won. Keep making ground.", tone: "note" };
}

// What a move did. The engine only sees mate once it is close, so the honest
// measure most of the time is how much room the king has left.
export function verdictFor(
  before: Score | null,
  after: Score,
  roomBefore: number,
  roomAfter: number,
): Verdict {
  const closer =
    before?.mate != null &&
    after.mate != null &&
    after.mate > 0 &&
    after.mate < before.mate;
  if (closer) return { text: "Good. The mate is a move closer.", tone: "good" };

  if (roomAfter < roomBefore) {
    const squares = `${roomAfter} square${roomAfter === 1 ? "" : "s"}`;
    return { text: `Good. The king is down to ${squares}.`, tone: "good" };
  }
  if (roomAfter > roomBefore) {
    return { text: `That gives the king room: ${roomAfter} squares now.`, tone: "note" };
  }
  return { text: "No change. The king's box is the same size.", tone: "note" };
}
