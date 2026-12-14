export type Difficulty = "easy" | "medium" | "hard";

// Score in centipawns from White's point of view. `mate` counts moves, so
// +3 means White mates in three.
export type Score = { cp: number; mate: number | null };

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
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage(`go depth ${depth}`);
      }),
  );
}

// Full-strength evaluation of a position, whatever the chosen difficulty.
export function evaluate(fen: string) {
  const whiteToMove = fen.split(" ")[1] === "w";
  const side = whiteToMove ? 1 : -1;

  return run(
    () =>
      new Promise<Score>((resolve) => {
        const worker = getEngine();
        let score: Score = { cp: 0, mate: null };

        function onMessage(event: MessageEvent) {
          const line = String(event.data);
          const found = line.match(/score (cp|mate) (-?\d+)/);

          if (found) {
            const value = Number(found[2]) * side;
            score =
              found[1] === "mate"
                ? {
                    cp: Math.sign(value) * (MATE_CP - Math.abs(value)),
                    mate: value,
                  }
                : { cp: value, mate: null };
          }

          if (/^bestmove/.test(line)) {
            worker.removeEventListener("message", onMessage);
            resolve(score);
          }
        }

        worker.addEventListener("message", onMessage);
        worker.postMessage("setoption name Skill Level value 20");
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage(`go depth ${EVAL_DEPTH}`);
      }),
  );
}
