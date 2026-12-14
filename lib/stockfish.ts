export type Difficulty = "easy" | "medium" | "hard";

// Score in centipawns from White's point of view. `mate` counts moves, so
// +3 means White mates in three.
export type Score = { cp: number; mate: number | null };

export type Line = { uci: string; score: Score };

// What the engine made of a position: its score, the move it would play, and
// how good the runner-up is. The gap between the two is what tells a forced
// move apart from one of several good ones. `lines` holds the top moves in
// order, for suggesting replies.
export type Analysis = {
  score: Score;
  best: string;
  second: Score | null;
  lines: Line[];
};

// Skill Level is Stockfish's own 0-20 strength setting.
const SETTINGS: Record<Difficulty, { skill: number; depth: number }> = {
  easy: { skill: 2, depth: 5 },
  medium: { skill: 8, depth: 10 },
  hard: { skill: 20, depth: 15 },
};

const EVAL_DEPTH = 12;
const MATE_CP = 10000;

let engine: Worker | null = null;
// One worker, so requests have to take turns or their output interleaves.
let queue: Promise<unknown> = Promise.resolve();

function getEngine() {
  if (!engine) {
    engine = new Worker("/stockfish-19-lite-single.js");
    engine.postMessage("uci");
  }
  return engine;
}

function run<T>(task: () => Promise<T>) {
  const next = queue.then(task, task);
  queue = next.catch(() => {});
  return next;
}

// Returns the best move as UCI ("e2e4", "e7e8q"), or null if there is none.
export function getBestMove(fen: string, difficulty: Difficulty) {
  const { skill, depth } = SETTINGS[difficulty];

  return run(
    () =>
      new Promise<string | null>((resolve) => {
        const worker = getEngine();

        function onMessage(event: MessageEvent) {
          const found = String(event.data).match(/^bestmove (\S+)/);
          if (!found) return;
          worker.removeEventListener("message", onMessage);
          resolve(found[1] === "(none)" ? null : found[1]);
        }

        worker.addEventListener("message", onMessage);
        worker.postMessage(`setoption name Skill Level value ${skill}`);
        worker.postMessage("setoption name MultiPV value 1");
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage(`go depth ${depth}`);
      }),
  );
}

function toScore(kind: string, value: number): Score {
  return kind === "mate"
    ? { cp: Math.sign(value) * (MATE_CP - Math.abs(value)), mate: value }
    : { cp: value, mate: null };
}

// Full-strength look at a position, whatever the chosen difficulty. Asks for
// the top three lines, so a move can be checked against what the engine
// wanted and the best replies can be shown.
export function evaluate(fen: string) {
  const side = fen.split(" ")[1] === "w" ? 1 : -1;

  return run(
    () =>
      new Promise<Analysis>((resolve) => {
        const worker = getEngine();
        const lines: Record<number, Line> = {};

        function onMessage(event: MessageEvent) {
          const line = String(event.data);
          const found = line.match(
            /multipv (\d+).*score (cp|mate) (-?\d+).* pv (\S+)/,
          );
          if (found) {
            lines[Number(found[1])] = {
              uci: found[4],
              score: toScore(found[2], Number(found[3]) * side),
            };
          }

          const done = line.match(/^bestmove (\S+)/);
          if (done) {
            worker.removeEventListener("message", onMessage);
            const top = [lines[1], lines[2], lines[3]].filter(
              (entry) => entry !== undefined,
            );
            resolve({
              score: lines[1]?.score ?? { cp: 0, mate: null },
              best: done[1],
              second: lines[2]?.score ?? null,
              lines: top,
            });
          }
        }

        worker.addEventListener("message", onMessage);
        worker.postMessage("setoption name Skill Level value 20");
        worker.postMessage("setoption name MultiPV value 3");
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage(`go depth ${EVAL_DEPTH}`);
      }),
  );
}
