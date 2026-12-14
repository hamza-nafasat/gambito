export type Difficulty = "easy" | "medium" | "hard";

// Skill Level is Stockfish's own 0-20 strength setting.
const SETTINGS: Record<Difficulty, { skill: number; depth: number }> = {
  easy: { skill: 2, depth: 5 },
  medium: { skill: 8, depth: 10 },
  hard: { skill: 20, depth: 15 },
};

let engine: Worker | null = null;

function getEngine() {
  if (!engine) {
    engine = new Worker("/stockfish-19-lite-single.js");
    engine.postMessage("uci");
  }
  return engine;
}

// Returns the best move as UCI ("e2e4", "e7e8q"), or null if there is none.
export function getBestMove(fen: string, difficulty: Difficulty) {
  const worker = getEngine();
  const { skill, depth } = SETTINGS[difficulty];

  return new Promise<string | null>((resolve) => {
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
  });
}
