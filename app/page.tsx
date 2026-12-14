"use client";

import { useEffect, useState } from "react";
import { Chess } from "chess.js";
import Board from "@/components/Board";
import SidePanel from "@/components/SidePanel";
import { getBestMove, type Difficulty } from "@/lib/stockfish";
import { getOpening } from "@/lib/openings";
import { getTrap, trapMessage } from "@/lib/traps";
import { bookMoveAt, playUciMove, uciSquares } from "@/lib/helpers";

type Color = "white" | "black";
type Hint = { from: string; to: string };

// A trap line wins over an opening line when both are picked.
function lineFor(trapId: string, openingId: string) {
  const trap = getTrap(trapId);
  if (trap) return trap.moves;
  return getOpening(openingId)?.moves ?? null;
}

function messageFor(
  trapId: string,
  openingId: string,
  history: string[],
  playerColor: Color,
) {
  const trap = getTrap(trapId);
  if (trap) return trapMessage(trap, history, playerColor === trap.side);
  const opening = getOpening(openingId);
  if (opening && !bookMoveAt(opening.moves, history)) return "Out of book";
  return "";
}

export default function Home() {
  const [game] = useState(() => new Chess());
  const [fen, setFen] = useState(game.fen());
  const [playerColor, setPlayerColor] = useState<Color>("white");
  const [orientation, setOrientation] = useState<Color>("white");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [coachOpeningId, setCoachOpeningId] = useState("");
  const [hintOpeningId, setHintOpeningId] = useState("");
  const [coachTrapId, setCoachTrapId] = useState("");
  const [hintTrapId, setHintTrapId] = useState("");
  const [hint, setHint] = useState<Hint | null>(null);
  const [message, setMessage] = useState("");
  const [thinking, setThinking] = useState(false);

  const playerTurn = game.turn() === playerColor[0];

  function refresh() {
    setMessage(
      messageFor(coachTrapId, coachOpeningId, game.history(), playerColor),
    );
    setFen(game.fen());
  }

  // The coach replies whenever the position settles on its turn.
  useEffect(() => {
    if (playerTurn || game.isGameOver()) return;

    let active = true;
    const timer = setTimeout(async () => {
      const line = lineFor(coachTrapId, coachOpeningId);
      const book = line ? bookMoveAt(line, game.history()) : null;
      let played = false;

      if (book) {
        played = game.moves().includes(book);
        if (played) game.move(book);
      }
      if (!played) {
        const best = await getBestMove(game.fen(), difficulty);
        if (!active || !best) return;
        playUciMove(game, best);
      }

      if (!active) return;
      setMessage(
        messageFor(coachTrapId, coachOpeningId, game.history(), playerColor),
      );
      setFen(game.fen());
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    fen,
    playerTurn,
    coachTrapId,
    coachOpeningId,
    difficulty,
    playerColor,
    game,
  ]);

  function handleDrop(from: string, to: string) {
    if (!playerTurn) return false;
    try {
      game.move({ from, to, promotion: "q" });
    } catch {
      return false;
    }
    setHint(null);
    refresh();
    return true;
  }

  async function handleHint() {
    if (game.isGameOver()) return;

    const trap = getTrap(hintTrapId);
    // When the coach is the one setting the trap, the hint is the way out,
    // so fall through to Stockfish instead of following the line.
    const follow = !trap || playerColor === trap.side;
    const line = follow ? lineFor(hintTrapId, hintOpeningId) : null;
    const book = line ? bookMoveAt(line, game.history()) : null;
    const bookMove = book
      ? game.moves({ verbose: true }).find((move) => move.san === book)
      : undefined;

    if (bookMove) {
      setHint({ from: bookMove.from, to: bookMove.to });
      if (trap) setMessage(trap.note);
      return;
    }

    setThinking(true);
    const best = await getBestMove(game.fen(), difficulty);
    setThinking(false);
    if (best) setHint(uciSquares(best));
    if (trap && !follow) setMessage(`Escape: ${trap.note}`);
  }

  function handleNewGame() {
    game.reset();
    setHint(null);
    refresh();
  }

  // Undo the coach's reply too, so the player gets their own move back.
  function handleUndo() {
    game.undo();
    if (game.turn() !== playerColor[0]) game.undo();
    setHint(null);
    refresh();
  }

  function handlePlayerColor(color: Color) {
    setPlayerColor(color);
    setOrientation(color);
    game.reset();
    setHint(null);
    setMessage("");
    setFen(game.fen());
  }

  function status() {
    if (game.isCheckmate())
      return game.turn() === "w" ? "Black wins." : "White wins.";
    if (game.isDraw()) return "Draw.";
    return playerTurn ? "Your move." : "Coach is thinking…";
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">OpenSage</h1>
        <p className="text-text-secondary mt-1 text-sm">
          Pick an opening or a trap and play it against the coach.
        </p>
      </header>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="mx-auto w-full max-w-xl lg:mx-0 lg:flex-1">
          <Board
            fen={fen}
            orientation={orientation}
            hint={hint}
            onDrop={handleDrop}
          />
        </div>

        <SidePanel
          playerColor={playerColor}
          difficulty={difficulty}
          coachOpeningId={coachOpeningId}
          hintOpeningId={hintOpeningId}
          coachTrapId={coachTrapId}
          hintTrapId={hintTrapId}
          history={game.history()}
          status={status()}
          message={message}
          thinking={thinking}
          onPlayerColor={handlePlayerColor}
          onDifficulty={setDifficulty}
          onCoachOpeningId={setCoachOpeningId}
          onHintOpeningId={setHintOpeningId}
          onCoachTrapId={setCoachTrapId}
          onHintTrapId={setHintTrapId}
          onHint={handleHint}
          onNewGame={handleNewGame}
          onUndo={handleUndo}
          onFlip={() =>
            setOrientation(orientation === "white" ? "black" : "white")
          }
        />
      </div>
    </main>
  );
}
