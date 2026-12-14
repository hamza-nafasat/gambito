import type { NextRequest } from "next/server";

// The games database needs a token; the masters one is open and is the backup.
const GAMES = "https://explorer.lichess.ovh/lichess";
const MASTERS = "https://explorer.lichess.ovh/masters";
const RATINGS = "1600,1800,2000,2200";
const SPEEDS = "blitz,rapid,classical";

type ExplorerMove = {
  san: string;
  uci: string;
  white: number;
  draws: number;
  black: number;
};

function explorerUrl(base: string, fen: string) {
  const url = new URL(base);
  url.searchParams.set("fen", fen);
  if (base === GAMES) {
    url.searchParams.set("ratings", RATINGS);
    url.searchParams.set("speeds", SPEEDS);
  }
  return url;
}

async function fetchExplorer(fen: string) {
  const token = process.env.LICHESS_TOKEN;

  if (token) {
    try {
      const response = await fetch(explorerUrl(GAMES, fen), {
        headers: { "User-Agent": "OpenSage", Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (response.ok) return response;
    } catch {
      // Fall through to the masters database.
    }
  }

  return fetch(explorerUrl(MASTERS, fen), {
    headers: { "User-Agent": "OpenSage" },
    cache: "no-store",
  });
}

export async function GET(request: NextRequest) {
  const fen = request.nextUrl.searchParams.get("fen");
  if (!fen) return Response.json({ error: "Missing fen" }, { status: 400 });

  try {
    const response = await fetchExplorer(fen);
    if (!response.ok) throw new Error("Explorer request failed");

    const data = await response.json();
    const moves = (data.moves ?? []).map((move: ExplorerMove) => ({
      san: move.san,
      uci: move.uci,
      white: move.white,
      draws: move.draws,
      black: move.black,
    }));
    return Response.json({ moves });
  } catch {
    return Response.json({ error: "Explorer unavailable" }, { status: 502 });
  }
}
