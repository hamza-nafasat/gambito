export type MoveStats = {
  san: string;
  uci: string;
  total: number;
  score: number;
};

// A move must be played at least this often, relative to the most popular
// move, before its score means anything.
const MIN_SHARE = 0.05;
const MIN_GAMES = 20;

// The reply with the best score (win + half draw) for `color`, or null if
// there is no data.
export async function bestReply(fen: string, color: "white" | "black") {
  try {
    const response = await fetch(
      `/api/explorer?fen=${encodeURIComponent(fen)}`,
    );
    if (!response.ok) return null;

    const data = await response.json();
    const rated: MoveStats[] = (data.moves ?? []).map(
      (move: {
        san: string;
        uci: string;
        white: number;
        draws: number;
        black: number;
      }) => {
        const total = move.white + move.draws + move.black;
        const wins = color === "white" ? move.white : move.black;
        const score = (wins + move.draws / 2) / total;
        return { san: move.san, uci: move.uci, total, score };
      },
    );
    if (rated.length === 0) return null;

    const mostPlayed = Math.max(...rated.map((move) => move.total));
    const floor = Math.max(MIN_GAMES, mostPlayed * MIN_SHARE);
    const popular = rated.filter((move) => move.total >= floor);
    const pool = popular.length > 0 ? popular : rated;
    return pool.reduce((best, move) => (move.score > best.score ? move : best));
  } catch {
    return null;
  }
}

export function describeStats(move: MoveStats) {
  const games =
    move.total >= 1000 ? `${Math.round(move.total / 1000)}k` : `${move.total}`;
  return `Played ${games} times, score ${Math.round(move.score * 100)}%`;
}
