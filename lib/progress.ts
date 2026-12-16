import { Chess } from "chess.js";
import type { Move } from "chess.js";
import { playUciMove } from "./helpers";
import { motifOf } from "./motifs";
import { lostChance } from "./review";
import type { Analysis } from "./stockfish";

// What a learned line remembers: how many clean recalls in a row, and when
// it should come round again.
export type Learned = { streak: number; due: number };

// A position you went wrong in, kept so it can be asked again. It is
// scheduled like a learned line, so answering it once does not retire it.
export type Blunder = {
  fen: string;
  played: string;
  best: string;
  lost: number;
  motif: string; // the idea behind the move you missed
  streak: number;
  due: number;
};

export type Progress = {
  lines: Record<string, Learned>; // lessons finished in Learn mode
  patterns: Record<string, Learned>; // tactical motifs practised
  drills: Record<string, Learned>; // endgame technique practised
  traps: string[]; // traps set or escaped
  games: Record<string, number>; // games played per opening family
  accuracy: number[]; // the player's accuracy, one entry per reviewed game
  mistakes: Blunder[]; // positions to practise, worst first
  rating: number; // the player's puzzle rating
  solves: number; // puzzles answered, right or wrong, so the rating settles
  missed: Record<string, number>; // ideas gone wrong, counted for all time
};

// Where a new player starts before any puzzle has been solved.
const START_RATING = 1200;

const KEY = "gambito-progress";
const OLD_KEY = "opensage-progress";

export const EMPTY: Progress = {
  lines: {},
  patterns: {},
  drills: {},
  traps: [],
  games: {},
  accuracy: [],
  mistakes: [],
  rating: START_RATING,
  solves: 0,
  missed: {},
};

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY);
    if (!raw) return EMPTY;
    const saved = { ...EMPTY, ...JSON.parse(raw) };
    // Records used to be a plain list of ids. Anything learned back then is
    // kept, and comes up for review straight away.
    if (Array.isArray(saved.lines)) {
      const lines: Record<string, Learned> = {};
      for (const id of saved.lines) lines[id] = { streak: 0, due: Date.now() };
      saved.lines = lines;
    }
    // Mistakes used to be kept without a schedule, and were dropped the first
    // time they were answered. Old ones come back straight away instead.
    saved.mistakes = saved.mistakes.map((old: Blunder) => ({
      ...old,
      motif: old.motif ?? "",
      streak: old.streak ?? 0,
      due: old.due ?? Date.now(),
    }));
    return saved;
  } catch {
    return EMPTY;
  }
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Out of space or blocked: the game still plays fine without a record.
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to do; the caller resets its own copy either way.
  }
}

export function averageAccuracy(progress: Progress) {
  if (progress.accuracy.length === 0) return 0;
  const total = progress.accuracy.reduce((sum, value) => sum + value, 0);
  return total / progress.accuracy.length;
}

export function gamesPlayed(progress: Progress) {
  return Object.values(progress.games).reduce((sum, value) => sum + value, 0);
}

// A tiny store so React can read localStorage without a mount effect.
let cache: Progress | null = null;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Cached, because React needs the same object back until something changes.
export function snapshot(): Progress {
  cache = cache ?? loadProgress();
  return cache;
}

// The server has no storage, so it renders an empty record.
export function serverSnapshot(): Progress {
  return EMPTY;
}

export function update(change: (current: Progress) => Progress) {
  const next = change(snapshot());
  if (next === cache) return;
  cache = next;
  saveProgress(next);
  for (const listener of listeners) listener();
}

export function reset() {
  cache = EMPTY;
  clearProgress();
  for (const listener of listeners) listener();
}

// The positions a player went wrong in, kept so they can be asked again, each
// carrying the idea behind the move that was missed.
export function blundersIn(
  moves: Move[],
  white: boolean,
  lookup: (fen: string) => Analysis | null,
): Blunder[] {
  const found: Blunder[] = [];

  for (const move of moves) {
    if ((move.color === "w") !== white) continue;
    const before = lookup(move.before);
    const after = lookup(move.after);
    if (!before?.best || !after) continue;

    const lost = Math.round(lostChance(move, before, after));
    if (lost < 10) continue;

    const best = playUciMove(new Chess(move.before), before.best);
    if (!best) continue;
    found.push({
      fen: move.before,
      played: move.san,
      best: best.san,
      lost,
      motif: motifOf(move.before, before.best),
      streak: 0,
      due: Date.now(),
    });
  }
  return found;
}

// A fresh set of mistakes folded into the record: the deck keeps the newest
// thirty, and the tally of missed ideas is kept for all time, so clearing the
// deck cannot hide a habit.
export function withBlunders(current: Progress, fresh: Blunder[]): Progress {
  const missed = { ...current.missed };
  for (const blunder of fresh) {
    if (!blunder.motif) continue;
    missed[blunder.motif] = (missed[blunder.motif] ?? 0) + 1;
  }
  const kept = current.mistakes.filter(
    (old) => !fresh.some((one) => one.fen === old.fen),
  );
  return { ...current, missed, mistakes: [...fresh, ...kept].slice(0, 30) };
}
