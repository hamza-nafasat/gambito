"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Chess } from "chess.js";
import type { Move, Square } from "chess.js";
import Board from "./Board";
import BoardFrame from "./BoardFrame";
import StartButton from "./StartButton";
import TacticsSetup from "./TacticsSetup";
import TacticsPanel from "./TacticsPanel";
import Commit from "./Commit";
import BoardSettings from "./BoardSettings";
import type { Mode } from "./Segmented";
import {
  checkIn,
  isPromotion,
  moveNumber,
  playUciMove,
  repliesTo,
  sanOf,
  stepIndex,
  uciSquares,
} from "@/lib/helpers";
import {
  drillById,
  kingRoom,
  mating,
  pawnVerdict,
  verdictFor,
  type Verdict,
} from "@/lib/drills";
import {
  patternName,
  sacrificeNote,
  type Band,
  type Puzzle,
} from "@/lib/puzzles";
import type { Threat } from "@/lib/threats";
import { pickRound, type Kind } from "@/lib/rounds";
import { nextRating } from "@/lib/rating";
import { PUZZLE_SECONDS } from "@/lib/clock";
import { classify } from "@/lib/review";
import type { Mark, Quality } from "@/lib/review";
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

type Props = {
  mode: Mode;
  progress: Progress;
  startPattern: string;
  onMode: (mode: Mode) => void;
};
type Spot = { from: string; to: string };

const REPLY_DELAY = 600;

export default function Tactics({
  mode,
  progress,
  startPattern,
  onMode,
}: Props) {
  const [game] = useState(() => new Chess());
  const [fen, setFen] = useState(game.fen());
  const [kind, setKind] = useState<Kind>("patterns");
  const [band, setBand] = useState<Band>("level");
  // The motif being solved: a pattern or a sacrifice, never both at once.
  const [pattern, setPattern] = useState(startPattern);
  const [drill, setDrill] = useState("");
  const [started, setStarted] = useState(false);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  // The blow the opponent is about to land, when that is what is being asked.
  const [threat, setThreat] = useState<Threat | null>(null);
  // Work it out first: the move you say you will play and their answer to it.
  const [calculate, setCalculate] = useState(true);
  const [candidate, setCandidate] = useState("");
  const [reply, setReply] = useState("");
  const [committed, setCommitted] = useState(false);
  // One clock per puzzle, for deciding under the pressure a game has.
  const [timed, setTimed] = useState(false);
  const [seconds, setSeconds] = useState(PUZZLE_SECONDS);
  // How the rating moved on the puzzle just finished.
  const [gained, setGained] = useState(0);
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
  // The mark on the move you just played, as the other modes show it, and
  // one mark per ply for the move list.
  const [marks, setMarks] = useState<Mark[]>([]);
  const [qualities, setQualities] = useState<(Quality | null)[]>([]);
  // Which ply the board is showing while you look back, or null when live.
  const [viewIndex, setViewIndex] = useState<number | null>(null);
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
  // When the clock on this puzzle runs out, as a moment in time.
  const deadline = useRef(0);

  // A threat round asks for one move, so it starts on the answer.
  const solution = threat
    ? ["", threat.uci]
    : puzzle
      ? puzzle.moves.split(" ")
      : [];
  const solving = kind !== "technique";
  const spotting = kind === "threats";
  const rated = puzzle?.rating ?? threat?.rating ?? 0;
  const yourTurn = solving ? step % 2 === 1 : game.turn() === "w";
  const ready = spotting ? true : solving ? Boolean(pattern) : Boolean(drill);
  const live = started && !over;
  // Nothing may be touched until the line has been worked out, and a threat
  // is a single guess, so there is nothing to calculate ahead there.
  const asking =
    calculate && solving && !spotting && live && yourTurn && !committed;

  // The board shows an earlier move while you look back, the live one otherwise.
  const moves = game.history({ verbose: true });
  const browsing = viewIndex !== null;
  const shown = viewIndex ?? moves.length;
  const shownMove = shown > 0 ? moves[shown - 1] : null;
  const viewFen = browsing ? (shownMove?.after ?? startFen) : fen;
  const lastMove = shownMove ?? null;

  // The opponent's moves come from the puzzle's own line, a beat behind so you
  // see them played.
  useEffect(() => {
    const line = puzzle ? puzzle.moves.split(" ") : [];
    if (!live || !solving || step % 2 !== 0 || step >= line.length) return;
    const timer = setTimeout(() => {
      const move = playUciMove(game, line[step]);
      if (move) play(soundFor(move));
      setFen(game.fen());
      setViewIndex(null);
      setStep(step + 1);
      setCommitted(false);
      setCandidate("");
      setReply("");
      setSeconds(PUZZLE_SECONDS);
      deadline.current = 0;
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

  // The clock on one puzzle. The deadline is held in a ref so the countdown
  // keeps its place, and running out counts the same as getting it wrong.
  useEffect(() => {
    if (!timed || !solving || !live || !yourTurn) return;
    if (deadline.current === 0) {
      deadline.current = Date.now() + PUZZLE_SECONDS * 1000;
    }
    const timer = setInterval(() => {
      const rest = Math.ceil((deadline.current - Date.now()) / 1000);
      setSeconds(Math.max(0, rest));
      if (rest > 0) return;
      setNote({ text: "Time. The clock decided that one.", tone: "bad" });
      finish(false);
    }, 500);
    return () => clearInterval(timer);
    // finish is rebuilt every render; the values it reads cannot change while
    // one puzzle is waiting for an answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timed, solving, live, yourTurn]);

  function begin() {
    setNote(null);
    setHint(null);
    setMarks([]);
    setQualities([]);
    setViewIndex(null);
    setPromotion(null);
    setOver("");
    setClean(true);
    setCommitted(false);
    setCandidate("");
    setReply("");
    setSeconds(PUZZLE_SECONDS);
    setGained(0);
    deadline.current = 0;
    before.current = null;

    const round = pickRound(
      kind,
      pattern,
      drill,
      band,
      progress.rating,
      seen.current,
    );
    if (!round) return;

    seen.current = [...seen.current, round.fen].slice(-30);
    game.load(round.fen);
    force.current = mating(round.fen);
    setStartFen(round.fen);
    setPuzzle(round.puzzle);
    setThreat(round.threat);
    setStep(round.step);
    setLeft(round.budget);
    setTarget(round.mate);
    setOrientation(round.orientation);
    setFen(game.fen());
    setStarted(true);
  }

  function finish(won: boolean) {
    setOver(won ? "won" : "lost");
    // Threats are practised as a whole rather than motif by motif, since the
    // motif is never shown.
    const id = spotting ? "threats" : solving ? pattern : drill;
    const field = solving ? "patterns" : "drills";

    // Only a clean solve counts as a win against the puzzle's own rating.
    const moved = rated
      ? nextRating(progress.rating, rated, progress.solves, won && clean)
      : progress.rating;
    setGained(moved - progress.rating);

    update((current) => {
      const next = {
        ...current,
        rating: moved,
        solves: rated ? current.solves + 1 : current.solves,
      };
      if (!won) return next;
      return {
        ...next,
        [field]: {
          ...current[field],
          [id]: afterLesson(current[field][id], clean),
        },
      };
    });
  }

  // The same position again, which is how both puzzles and technique sink in.
  function retry() {
    if (!startFen) return;
    game.load(startFen);
    setMarks([]);
    setQualities([]);
    setViewIndex(null);
    setHint(null);
    setStep(spotting ? 1 : 0);
    setLeft(drillById(drill)?.budget ?? 0);
    setNote(null);
    setOver("");
    setClean(true);
    setCommitted(false);
    setCandidate("");
    setReply("");
    setSeconds(PUZZLE_SECONDS);
    deadline.current = 0;
    before.current = null;
    setFen(game.fen());
  }

  // Choosing the move plays it: the line was given, so there is no taking it
  // back on second thoughts.
  function submitCommit() {
    const move = game
      .moves({ verbose: true })
      .find((option) => option.san === candidate);
    if (!move) return;
    setCommitted(true);
    // Straight past the gate: this is the move the gate was waiting for.
    tryMove(move.from, move.to, move.promotion ?? "q", true);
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
      setQualities((list) => list.slice(0, game.history().length));
      // The line was wrong, so it has to be worked out again rather than
      // guessed at on the board.
      setCommitted(false);
      setCandidate("");
      setReply("");
      refuse("Not that one. Look again.");
      return;
    }
    setNote({ text: "That is it.", tone: "good" });
    const next = step + 1;
    // The move was right; now see whether the answer to it was read as well.
    if (reply) {
      const coming = sanOf(game.fen(), solution[next]);
      if (coming && coming !== reply) {
        setClean(false);
        setNote({
          text: `Right move. Their answer is ${coming} though, not ${reply}.`,
          tone: "note",
        });
      }
    }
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
      setNote({ text: "Stalemate. The king needed a square.", tone: "bad" });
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
      drillById(drill)?.kind === "pawn"
        ? pawnVerdict(before.current, after.score)
        : verdictFor(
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
      setNote({ text: "That lets go of the piece you mate with.", tone: "bad" });
      finish(false);
      return;
    }
    if (game.isDraw() || game.isStalemate()) {
      setNote({ text: "That is a draw. The win has gone.", tone: "bad" });
      finish(false);
    }
  }

  async function mark(move: Move, ply: number) {
    const seenFrom = facing.current;
    if (!seenFrom) return;
    const after = await evaluate(game.fen());
    // The move may have been taken back while the engine was thinking.
    if (ply >= game.history().length) return;
    const quality = classify(move, seenFrom, after, false);
    setMarks([{ from: move.from, to: move.to, quality }]);
    setQualities((list) => {
      const next = [...list];
      next[ply] = quality;
      return next;
    });
  }

  function tryMove(from: string, to: string, piece: string, given = false) {
    if (!live || !yourTurn || thinking || browsing) return false;
    if (asking && !given) return false;
    let move;
    try {
      move = game.move({ from, to, promotion: piece });
    } catch {
      return false;
    }

    play(soundFor(move));
    setFen(game.fen());
    setHint(null);
    setViewIndex(null);
    void mark(move, game.history().length - 1);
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
    if (!live || !yourTurn || promotion || asking) return [];
    return game
      .moves({ square: square as Square, verbose: true })
      .map((move) => ({ to: move.to, capture: Boolean(move.captured) }));
  }

  // In a puzzle the hint is the move the line asks for; in a drill it is the
  // engine's choice, since any legal move is allowed there.
  async function showHint() {
    if (!live || !yourTurn) return;
    setClean(false);
    if (solving) {
      const uci = solution[step];
      if (uci) setHint(uciSquares(uci));
      return;
    }
    const best = await getBestMove(game.fen(), "hard");
    if (best) setHint(uciSquares(best));
  }

  function jump(delta: number) {
    setViewIndex(stepIndex(shown, moves.length, delta));
  }

  // Picking the last move means going back to the live position.
  function showPly(ply: number) {
    setViewIndex(ply + 1 >= moves.length ? null : ply + 1);
  }

  function leave() {
    setStarted(false);
    setQualities([]);
    setViewIndex(null);
    setOver("");
    setNote(null);
    setHint(null);
    setMarks([]);
  }

  function status() {
    if (browsing) return `Looking back at move ${moveNumber(shown - 1)}.`;
    if (over === "won") {
      if (spotting) return "You saw it coming.";
      return solving ? "Solved." : "Drill complete.";
    }
    if (over === "lost") {
      return spotting && threat ? `It was ${threat.san}.` : "Not this time.";
    }
    if (!yourTurn) return "…";
    if (spotting) {
      const them = orientation === "white" ? "Black" : "White";
      return `${them} is about to strike. Play the move you see coming.`;
    }
    if (asking) return "Work the line out, then give it.";
    if (solving) {
      const side = orientation === "white" ? "White" : "Black";
      return `${side} to move. Find the best move.`;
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
    setThreat(null);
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
      calculate={calculate}
      timed={timed}
      onPattern={setPattern}
      onDrill={setDrill}
      onCalculate={setCalculate}
      onTimed={setTimed}
    />
  );

  return (
    <main className="flex w-full flex-col px-4 pt-4 pb-8 sm:px-6 lg:h-dvh lg:overflow-hidden lg:py-5">
      <div className="grid items-start gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-stretch lg:gap-6">
        <div className="-mx-4 sm:mx-auto sm:w-full sm:max-w-xl lg:mx-0 lg:w-full lg:max-w-none">
          <BoardFrame onSettings={() => setLookOpen(true)}>
            <Board
              fen={viewFen}
              orientation={orientation}
              hint={hint}
              lastMove={
                lastMove ? { from: lastMove.from, to: lastMove.to } : null
              }
              checkSquare={checkIn(viewFen)}
              marks={look.qualityIcons && !browsing ? marks : []}
              shake={shake}
              interactive={Boolean(
                live && yourTurn && !thinking && !browsing && !asking,
              )}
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
            <TacticsPanel
              title={
                spotting
                  ? "Their threat"
                  : solving
                    ? patternName(pattern)
                    : (drillById(drill)?.name ?? "")
              }
              rating={rated}
              seconds={timed && solving && live ? seconds : null}
              gained={gained}
              over={Boolean(over)}
              status={status()}
              note={note}
              aside={kind === "sacrifice" ? sacrificeNote(pattern) : ""}
              commit={
                asking && (
                  <Commit
                    moves={game.moves()}
                    candidate={candidate}
                    replies={candidate ? repliesTo(game.fen(), candidate) : []}
                    reply={reply}
                    onCandidate={(san) => {
                      setCandidate(san);
                      setReply("");
                    }}
                    onReply={setReply}
                    onSubmit={submitCommit}
                  />
                )
              }
              history={game.history()}
              current={shown - 1}
              qualities={look.qualityIcons ? qualities : []}
              live={Boolean(live)}
              thinking={thinking}
              canBack={shown > 0}
              canForward={browsing}
              nextLabel={
                spotting
                  ? "Another one"
                  : solving
                    ? "Next puzzle"
                    : "Another position"
              }
              onBack={() => jump(-1)}
              onForward={() => jump(1)}
              onHint={showHint}
              onSelect={showPly}
              onNext={begin}
              onRetry={retry}
              onLeave={leave}
            />
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-5">
              <div className="scroll-soft flex min-h-0 flex-1 flex-col gap-5 lg:overflow-y-auto">
                {setup}
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <StartButton
                  label={
                    spotting
                      ? "Start"
                      : solving
                        ? "Start solving"
                        : "Start drill"
                  }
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
