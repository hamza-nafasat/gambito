"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Chess } from "chess.js";
import type { Move, Square } from "chess.js";
import Board from "./Board";
import BoardFrame from "./BoardFrame";
import CoachCard from "./CoachCard";
import PanelButton from "./PanelButton";
import StartButton from "./StartButton";
import TacticsSetup, { type Kind } from "./TacticsSetup";
import BoardSettings from "./BoardSettings";
import type { Mode } from "./Segmented";
import {
  isPromotion,
  kingSquare,
  playUciMove,
  uciSquares,
} from "@/lib/helpers";
import {
  drillById,
  kingRoom,
  mating,
  pickStart,
  verdictFor,
  type Verdict,
} from "@/lib/drills";
import {
  patternName,
  pickPuzzle,
  sacrificeNote,
  type Band,
  type Puzzle,
} from "@/lib/puzzles";
import { classify } from "@/lib/review";
import type { Mark } from "@/lib/review";
import { evaluate, getBestMove } from "@/lib/stockfish";
import type { Analysis, Score } from "@/lib/stockfish";
import { afterLesson } from "@/lib/schedule";
import { update, type Progress } from "@/lib/progress";
import {
  play,
  serverSound,
  setSoundOn,
  soundFor,
  soundOn,
  subscribeSound,
} from "@/lib/sounds";
import {
  serverSettings,
  settings as readSettings,
  subscribeSettings,
} from "@/lib/board-settings";

type Props = { mode: Mode; progress: Progress; onMode: (mode: Mode) => void };
type Spot = { from: string; to: string };

const REPLY_DELAY = 600;

export default function Tactics({ mode, progress, onMode }: Props) {
  const [game] = useState(() => new Chess());
  const [fen, setFen] = useState(game.fen());
  const [kind, setKind] = useState<Kind>("patterns");
  const [band, setBand] = useState<Band>("hard");
  // The motif being solved: a pattern or a sacrifice, never both at once.
  const [pattern, setPattern] = useState("");
  const [drill, setDrill] = useState("");
  const [started, setStarted] = useState(false);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  // How much of the puzzle's solution has been played, the opponent's opening
  // blunder included, so an odd number means it is your turn.
  const [step, setStep] = useState(0);
  const [left, setLeft] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  // The position this drill began from, so it can be tried again.
  const [startFen, setStartFen] = useState("");
  const [note, setNote] = useState<Verdict | null>(null);
  const [hint, setHint] = useState<Spot | null>(null);
  const [promotion, setPromotion] = useState<Spot | null>(null);
  const [shake, setShake] = useState(0);
  // The mark on the move you just played, as the other modes show it.
  const [marks, setMarks] = useState<Mark[]>([]);
  const [lookOpen, setLookOpen] = useState(false);
  const sound = useSyncExternalStore(subscribeSound, soundOn, serverSound);
  const look = useSyncExternalStore(
    subscribeSettings,
    readSettings,
    serverSettings,
  );
  const [thinking, setThinking] = useState(false);
  const [over, setOver] = useState<"" | "won" | "lost">("");
  // Solved without a wrong move or a peek: only that pushes the motif out.
  const [clean, setClean] = useState(true);
  const seen = useRef<string[]>([]);
  // The engine's view before your move, to judge what the move did.
  const before = useRef<Score | null>(null);
  // The engine's read on the position you are looking at, kept so the move
  // you play out of it can be marked.
  const facing = useRef<Analysis | null>(null);
  // The king's room before your move, and the men you started the drill with.
  const room = useRef(0);
  const force = useRef(0);

  const solution = puzzle ? puzzle.moves.split(" ") : [];
  const solving = kind !== "technique";
  const yourTurn = solving ? step % 2 === 1 : game.turn() === "w";
  const lastMove = game.history({ verbose: true }).at(-1) ?? null;
  const ready = solving ? Boolean(pattern) : Boolean(drill);
  const live = started && !over;

  // The opponent's moves come from the puzzle's own line, a beat behind so you
  // see them played.
  useEffect(() => {
    const line = puzzle ? puzzle.moves.split(" ") : [];
    if (!live || !solving || step % 2 !== 0 || step >= line.length) return;
    const timer = setTimeout(() => {
      const move = playUciMove(game, line[step]);
      if (move) play(soundFor(move));
      setFen(game.fen());
      setStep(step + 1);
    }, REPLY_DELAY);
    return () => clearTimeout(timer);
  }, [live, solving, step, puzzle, game]);

  // The engine's read of the position you are about to move in: the verdict
  // on a drill move comes from it, and so does the mark on any move.
  useEffect(() => {
    if (!live || !yourTurn) return;
    let current = true;
    before.current = null;
    facing.current = null;
    room.current = kingRoom(fen);
    evaluate(fen).then((analysis) => {
      if (!current) return;
      before.current = analysis.score;
      facing.current = analysis;
    });
    return () => {
      current = false;
    };
  }, [live, yourTurn, fen]);

  function begin() {
    setNote(null);
    setHint(null);
    setMarks([]);
    setPromotion(null);
    setOver("");
    setClean(true);
    before.current = null;

    if (solving) {
      const next = pickPuzzle(pattern, band, seen.current);
      if (!next) return;
      seen.current = [...seen.current, next.fen].slice(-30);
      game.load(next.fen);
      setPuzzle(next);
      setStep(0);
      setTarget(null);
      setOrientation(game.turn() === "w" ? "black" : "white");
    } else {
      const start = pickStart(drill, seen.current);
      const budget = drillById(drill)?.budget ?? 0;
      if (!start) return;
      seen.current = [...seen.current, start.fen].slice(-30);
      game.load(start.fen);
      setStartFen(start.fen);
      force.current = mating(start.fen);
      setPuzzle(null);
      setStep(0);
      setLeft(budget);
      setTarget(start.mate);
      setOrientation("white");
    }
    setFen(game.fen());
    setStarted(true);
  }

  function finish(won: boolean) {
    setOver(won ? "won" : "lost");
    if (!won) return;
    const id = solving ? pattern : drill;
    const field = solving ? "patterns" : "drills";
    update((current) => ({
      ...current,
      [field]: {
        ...current[field],
        [id]: afterLesson(current[field][id], clean),
      },
    }));
  }

  // The same drill position again, which is how technique sinks in.
  function retry() {
    setMarks([]);
    if (!startFen) return;
    game.load(startFen);
    setLeft(drillById(drill)?.budget ?? 0);
    setNote(null);
    setOver("");
    setClean(true);
    before.current = null;
    setFen(game.fen());
  }

  function refuse(text: string) {
    setNote({ text, tone: "bad" });
    setClean(false);
    setShake((count) => count + 1);
  }

  // Your move in a puzzle: it has to be the one the line asks for, though a
  // mate of your own is always good enough.
  function answerPuzzle(uci: string, mated: boolean) {
    if (uci !== solution[step] && !mated) {
      game.undo();
      setFen(game.fen());
      setMarks([]);
      refuse("Not the move here. Look again at what is loose.");
      return;
    }
    setNote({ text: "Right — that is the idea.", tone: "good" });
    const next = step + 1;
    setStep(next);
    if (mated || next >= solution.length) finish(true);
  }

  // Your move in a drill: anything legal, judged by what it did to the win.
  async function answerDrill(mated: boolean) {
    const moves = left - 1;
    setLeft(moves);
    if (mated) {
      setNote({ text: "Mate. That is the technique.", tone: "good" });
      finish(true);
      return;
    }
    if (game.isStalemate()) {
      setNote({ text: "Stalemate — the king needs a square.", tone: "bad" });
      finish(false);
      return;
    }
    if (moves <= 0) {
      setNote({
        text: "Out of moves. Try it again from the start.",
        tone: "bad",
      });
      finish(false);
      return;
    }

    setThinking(true);
    const after = await evaluate(game.fen());
    setNote(
      verdictFor(
        before.current,
        after.score,
        room.current,
        kingRoom(game.fen()),
      ),
    );

    const reply = await getBestMove(game.fen(), "hard");
    setThinking(false);
    if (!reply) return;
    const move = playUciMove(game, reply);
    if (move) play(soundFor(move));
    setFen(game.fen());

    // The only way to lose a won ending is to let the piece go or to let the
    // position fizzle out.
    if (mating(game.fen()) < force.current) {
      setNote({ text: "That drops the piece doing the mating.", tone: "bad" });
      finish(false);
      return;
    }
    if (game.isDraw() || game.isStalemate()) {
      setNote({ text: "Drawn — the win has gone.", tone: "bad" });
      finish(false);
    }
  }

  async function mark(move: Move) {
    const before = facing.current;
    if (!before) return;
    const after = await evaluate(game.fen());
    setMarks([
      {
        from: move.from,
        to: move.to,
        quality: classify(move, before, after, false),
      },
    ]);
  }

  function tryMove(from: string, to: string, piece: string) {
    if (!live || !yourTurn || thinking) return false;
    let move;
    try {
      move = game.move({ from, to, promotion: piece });
    } catch {
      return false;
    }

    play(soundFor(move));
    setFen(game.fen());
    setHint(null);
    void mark(move);
    const mated = game.isCheckmate();
    if (solving)
      answerPuzzle(move.from + move.to + (move.promotion ?? ""), mated);
    else void answerDrill(mated);
    return true;
  }

  function handleDrop(from: string, to: string) {
    if (!live || !yourTurn || thinking || promotion) return false;
    // Ask which piece the pawn becomes instead of assuming a queen.
    if (isPromotion(game, from, to)) {
      setPromotion({ from, to });
      return false;
    }
    return tryMove(from, to, "q");
  }

  function handlePromote(piece: string) {
    if (!promotion) return;
    const { from, to } = promotion;
    setPromotion(null);
    tryMove(from, to, piece);
  }

  // Where the piece on a square can go, for moving by clicks.
  function movesFrom(square: string) {
    if (!live || !yourTurn || promotion) return [];
    return game
      .moves({ square: square as Square, verbose: true })
      .map((move) => ({ to: move.to, capture: Boolean(move.captured) }));
  }

  function showAnswer() {
    const uci = solution[step];
    if (!uci) return;
    setHint(uciSquares(uci));
    setClean(false);
  }

  function leave() {
    setStarted(false);
    setOver("");
    setNote(null);
    setHint(null);
    setMarks([]);
  }

  function status() {
    if (over === "won") return solving ? "Solved." : "Drill complete.";
    if (over === "lost") return "Not this time.";
    if (!yourTurn) return "…";
    if (solving) {
      const side = orientation === "white" ? "White" : "Black";
      return `${side} to move — find the ${patternName(pattern).toLowerCase()}.`;
    }
    const fresh = game.history().length === 0;
    const mate = fresh && target ? `Mate in ${target} · ` : "";
    return `${mate}${left} move${left === 1 ? "" : "s"} left`;
  }

  // Pattern ids and sacrifice ids are different lists, so the pick is dropped
  // when you switch between them.
  function changeKind(next: Kind) {
    setKind(next);
    setPattern("");
  }

  const setup = (
    <TacticsSetup
      mode={mode}
      kind={kind}
      band={band}
      pattern={pattern}
      drill={drill}
      progress={progress}
      onMode={onMode}
      onKind={changeKind}
      onBand={setBand}
      onPattern={setPattern}
      onDrill={setDrill}
    />
  );

  return (
    <main className="flex w-full flex-col px-4 pt-4 pb-8 sm:px-6 lg:h-dvh lg:overflow-hidden lg:py-5">
      <div className="grid items-start gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-stretch lg:gap-6">
        <div className="-mx-4 sm:mx-auto sm:w-full sm:max-w-xl lg:mx-0 lg:w-full lg:max-w-none">
          <BoardFrame onSettings={() => setLookOpen(true)}>
            <Board
              fen={fen}
              orientation={orientation}
              hint={hint}
              lastMove={
                lastMove ? { from: lastMove.from, to: lastMove.to } : null
              }
              checkSquare={game.isCheck() ? kingSquare(game) : null}
              marks={look.qualityIcons ? marks : []}
              shake={shake}
              interactive={Boolean(live && yourTurn && !thinking)}
              promotion={promotion}
              movesFrom={movesFrom}
              onDrop={handleDrop}
              onPromote={handlePromote}
              onCancelPromotion={() => setPromotion(null)}
            />
          </BoardFrame>
        </div>

        <aside className="bg-panel/80 panel-edge animate-rise flex w-full flex-col rounded-[20px] p-5 ring-1 ring-white/10 ring-inset backdrop-blur-xl lg:min-h-0">
          {started ? (
            <div className="flex min-h-0 flex-1 flex-col gap-5">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 ring-inset">
                  {solving ? patternName(pattern) : drillById(drill)?.name}
                </span>
                {solving && puzzle && (
                  <span className="text-text-secondary rounded-full bg-white/5 px-3 py-1.5 text-xs tabular-nums">
                    {puzzle.rating}
                  </span>
                )}
              </div>

              <p className="text-center text-sm font-medium">{status()}</p>
              {kind === "sacrifice" && (
                <p className="text-text-secondary text-center text-xs">
                  {sacrificeNote(pattern)}
                </p>
              )}
              <CoachCard you={note} coach="" />

              <div className="mt-auto flex flex-col gap-2">
                {over && (
                  <StartButton
                    label={solving ? "Next puzzle" : "Another position"}
                    onClick={begin}
                  />
                )}
                {!over && solving && (
                  <PanelButton label="Show me" onClick={showAnswer} />
                )}
                <div className="flex gap-2">
                  {!solving && (
                    <PanelButton
                      label={over ? "Try again" : "Restart"}
                      onClick={retry}
                    />
                  )}
                  <PanelButton
                    label={solving ? "Change motif" : "Change drill"}
                    onClick={leave}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-5">
              <div className="scroll-soft flex min-h-0 flex-1 flex-col gap-5 lg:overflow-y-auto">
                {setup}
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <StartButton
                  label={solving ? "Start solving" : "Start drill"}
                  disabled={!ready}
                  onClick={begin}
                />
                {!ready && (
                  <p className="text-text-secondary text-center text-xs">
                    Pick something to practise first.
                  </p>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      <BoardSettings
        open={lookOpen}
        settings={look}
        sound={sound}
        onClose={() => setLookOpen(false)}
        onSound={setSoundOn}
      />
    </main>
  );
}
