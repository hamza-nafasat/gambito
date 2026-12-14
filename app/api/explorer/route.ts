import type { NextRequest } from "next/server";

// The Lichess games database needs a token, the masters one is open.
const EXPLORER = "https://explorer.lichess.ovh/masters";

type ExplorerMove = {
  san: string;
  uci: string;
  white: number;
  draws: number;
  black: number;
};

export async function GET(request: NextRequest) {
  const fen = request.nextUrl.searchParams.get("fen");
  if (!fen) return Response.json({ error: "Missing fen" }, { status: 400 });

  try {
    const url = new URL(EXPLORER);
    url.searchParams.set("fen", fen);
    const response = await fetch(url, {
      headers: { "User-Agent": "OpenSage" },
      cache: "no-store",
    });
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
