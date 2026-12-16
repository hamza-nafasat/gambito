"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Chess } from "chess.js";
import type { Move, Square } from "chess.js";
import Board from "@/components/Board";
import BoardFrame from "@/components/BoardFrame";
import EvalBar from "@/components/EvalBar";
import ActionBar from "@/components/ActionBar";
import Settings from "@/components/Settings";
import PlayPanel from "@/components/PlayPanel";
import Drawer from "@/components/Drawer";
import StartButton from "@/components/StartButton";
import Controls from "@/components/Controls";
import PanelButton from "@/components/PanelButton";
import ReviewPanel, { type Mistake } from "@/components/ReviewPanel";
import ProgressSection from "@/components/ProgressSection";
import IdeaCard from "@/components/IdeaCard";
import CoachCard from "@/components/CoachCard";
import Tactics from "@/components/Tactics";
import Clock from "@/components/Clock";
import BoardSettings from "@/components/BoardSettings";
import Section from "@/components/Section";
import {
  play,
  serverSound,
  setSoundOn,
  soundFor,
  soundOn,
  subscribeSound,
} from "@/lib/sounds";
import { afterLesson, afterMistake } from "@/lib/schedule";
import { controlById } from "@/lib/clock";
import { motifOf } from "@/lib/motifs";
import {
  serverSettings,
  settings as readSettings,
  subscribeSettings,
} from "@/lib/board-settings";
import {
  reset as resetProgress,
  serverSnapshot,
  snapshot,
  subscribe,
  update,
  type Blunder,
  type Progress,
} from "@/lib/progress";
import type { Mode } from "@/components/Segmented";
import { evaluate, getBestMove } from "@/lib/stockfish";
import type { Analysis, Difficulty } from "@/lib/stockfish";
import {
  QUALITY,
  classify,
  engineOrder,
  lostChance,
  moveAccuracy,
  suggestions,
  terminalScore,
} from "@/lib/review";
import type { Mark, Quality, Suggestion } from "@/lib/review";
import {
  commonFamilyMove,
  currentVariation,
  getOpening,
  inBook,
  randomFamilyMove,
  sideOf,
} from "@/lib/openings";
import { deviationAt, mistakeFor, noteFor } from "@/lib/coach";
import {
  hasDrill,
  playedFeedback,
  refusedFeedback,
  type Feedback,
} from "@/lib/lesson";
import { ideaFor } from "@/lib/ideas";
import { getTrap, trapMessage } from "@/lib/traps";
import {
  completedLine,
  expectedMoves,
  learnMove,
  lineComplete,
  lineLength,
} from "@/lib/learn";
import { bestReply, describeStats } from "@/lib/explorer";
import {
  bookMoveAt,
  checkIn,
  isPromotion,
  moveNumber,
  playUciMove,
  stepIndex,
  uciSquares,
} from "@/lib/helpers";

type Color = "white" | "black";
type Hint = { from: string; to: string };
type Choice = { family: string; variationId: string; trapId: string };

// The next book move and the line it belongs to. A trap wins over an opening,
// and a chosen variation over the whole family. `random` is for the coach, so
// it wanders through the family instead of always picking the same line.
function resolveLine(choice: Choice, history: string[], random: boolean) {
  const trap = getTrap(choice.trapId);
  if (trap) {
    const move = bookMoveAt(trap.moves, history);
    return move ? { move, name: trap.name } : null;
  }

  const opening = getOpening(choice.variationId);
  if (opening) {
    const move = bookMoveAt(opening.moves, history);
    return move ? { move, name: opening.name } : null;
  }

  if (choice.family) {
    return random
      ? randomFamilyMove(choice.family, history)
      : commonFamilyMove(choice.family, history);
  }
  return null;
}

function messageFor(choice: Choice, history: string[], playerColor: Color) {
  const trap = getTrap(choice.trapId);
  if (trap) return trapMessage(trap, history, playerColor === trap.side);
  if (!choice.family && !choice.variationId) return "";
  return resolveLine(choice, history, false) ? "" : "Out of book";
}

const START_FEN = new Chess().fen();

export default function Home() {
  const [game] = useState(() => new Chess());
  const [fen, setFen] = useState(game.fen());
  const [mode, setMode] = useState<Mode>("play");
  const [playerColor, setPlayerColor] = useState<Color>("white");
  const [orientation, setOrientation] = useState<Color>("white");
  const [difficulty, setDifficulty] = useState<Difficulty>("hard");
  const [coachFamily, setCoachFamily] = useState("");
  const [coachVariationId, setCoachVariationId] = useState("");
  const [hintFamily, setHintFamily] = useState("");
  const [hintVariationId, setHintVariationId] = useState("");
  const [coachTrapId, setCoachTrapId] = useState("");
  const [hintTrapId, setHintTrapId] = useState("");
  const [hint, setHint] = useState<Hint | null>(null);
  // The engine's second and third choices, drawn faded behind the hint.
  // The pawn move waiting for a piece to be chosen.
  const [promotion, setPromotion] = useState<Hint | null>(null);
  const [message, setMessage] = useState("");
  // What the lesson has to say about the last move on each side.
  const [youNote, setYouNote] = useState<Feedback | null>(null);
  const [coachNote, setCoachNote] = useState("");
  // Drilling: the coach plays a common mistake and waits to be punished.
  const [drill, setDrill] = useState(false);
  // The one move a drill waits for: the punishment for the coach's mistake,
  // or the move you missed in an earlier game.
  const [answer, setAnswer] = useState<string | null>(null);
  // Recall: the lesson with the help switched off, which is what counts.
  const [recall, setRecall] = useState(false);
  const [helped, setHelped] = useState(false);
  const [stats, setStats] = useState("");
  const [thinking, setThinking] = useState(false);
  // How many plies the board is showing; null means the live position.
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  // The board is set up first; the panel only shows a game once it starts.
  const [started, setStarted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lookOpen, setLookOpen] = useState(false);
  const [shake, setShake] = useState(0);
  // Beat mode only: the time control, and what each side has left in seconds.
  const [control, setControl] = useState("off");
  const [clock, setClock] = useState<[number, number]>([0, 0]);
  // The plan to follow while playing on from a finished lesson.
  const [plan, setPlan] = useState("");
  // The motif Tactics opens on when it is reached from a weakness.
  const [practiseMotif, setPractiseMotif] = useState("");
  const sound = useSyncExternalStore(subscribeSound, soundOn, serverSound);
  const look = useSyncExternalStore(
    subscribeSettings,
    readSettings,
    serverSettings,
  );
  const progress: Progress = useSyncExternalStore(
    subscribe,
    snapshot,
    serverSnapshot,
  );
  // Analysing the whole game, as opposed to `reviewing` an earlier position.
  const [analysing, setAnalysing] = useState(false);
  const [reviewShare, setReviewShare] = useState(0);
  const [reviewed, setReviewed] = useState(false);
  // Scores are keyed by position, so they survive undo and a new game.
  const [evals, setEvals] = useState<Record<string, Analysis>>({});
  const pending = useRef(new Set<string>());
  // A game counts once, on the first move the player actually makes.
  const counted = useRef(false);
  // Bumped by a reset, so a review still running drops its result.
  const reviewRun = useRef(0);
  // The lesson already written down, so finishing it records it once.
  const recorded = useRef("");
  // The position an explanation was asked about, so a slow answer about a
  // move you have already moved on from is dropped.
  const asking = useRef("");
  // The stored mistake being practised, cleared off the list once it is put
  // right, and whether it was answered without a slip.
  const practising = useRef("");
  const slipped = useRef(false);

  const playerTurn = game.turn() === playerColor[0];
  const moves = game.history({ verbose: true });

  // The board shows an earlier position while reviewing, the live one otherwise.
  const shown = reviewIndex ?? moves.length;
  const reviewing = reviewIndex !== null;
  const shownMove = shown > 0 ? moves[shown - 1] : null;
  const viewFen = reviewing ? (shownMove ? shownMove.after : START_FEN) : fen;
  const lastMove = shownMove
    ? { from: shownMove.from, to: shownMove.to }
    : null;
  const checkSquare = checkIn(viewFen);
  const limit = controlById(control);
  const clocked = started && mode === "beat" && limit.start > 0;
  // Read off the clock rather than stored, so there is one source for it.
  const flagged = !clocked
    ? null
    : clock[0] <= 0
      ? "white"
      : clock[1] <= 0
        ? "black"
        : null;

  // Only the live position can be finished, and a result stands in for a score.
  const endScore = terminalScore(fen);
  const finished = endScore !== null || flagged !== null;

  // Beat mode is a test, and so is a recall lesson: the engine keeps quiet
  // until the review is run, with no scores and no move marks to read.
  const noHelp = mode === "beat" || (mode === "learn" && recall);
  const showQuality = !noHelp || reviewed;
  const showBar = started && showQuality && look.evalBar;

  function scoreAt(position: string) {
    if (endScore && position === fen) return endScore;
    return evals[position] ?? null;
  }

  const shownScore = scoreAt(viewFen);

  // Play coaches you through the opening; Beat is a test, so it gets no help.
  // Only shown once the engine has looked at the position, and never next to
  // a finished review, which needs the room more. A drill shows nothing: the
  // whole point is to find the move yourself.
  const analysis = evals[fen] ?? null;
  const helping =
    started && playerTurn && !reviewing && !reviewed && !finished && !noHelp;
  const advice =
    analysis && helping && !answer ? suggestions(fen, analysis) : [];

  // A lesson shows its own moves instead: the one the line plays here, or
  // both when the line splits.
  const lessonMoves =
    mode === "learn" && helping && !answer
      ? expectedMoves(coachFamily, coachVariationId, game.history())
      : [];
  // A fixed line has one move; a whole family can branch many ways, and three
  // is as many as anyone can hold in mind at once. Strongest first, the same
  // order the engine's own suggestions come in.
  const book: Suggestion[] = engineOrder(fen, lessonMoves, analysis)
    .slice(0, 3)
    .map((san) => ({ san, quality: "book" }));

  // A move's quality is the drop between the scores either side of it.
  const sans = moves.map((move) => move.san);
  const qualities = moves.map((move, index) => {
    const before = scoreAt(move.before);
    const after = scoreAt(move.after);
    if (!before || !after) return null;
    return classify(move, before, after, inBook(sans.slice(0, index + 1)));
  });
  // Mark the player's last move and the coach's reply to it. Moving again
  // starts a fresh pair, so only the moves being compared stay marked.
  const marks: Mark[] = [];
  for (let ply = shown - 1; showQuality && ply >= 0; ply--) {
    const { from, to, color } = moves[ply];
    const quality = qualities[ply];
    // A capture can put two marks on one square; the later move wins.
    if (quality && !marks.some((mark) => mark.to === to)) {
      marks.push({ from, to, quality });
    }
    if (color === playerColor[0]) break;
  }
  // Traps belong to Play mode only.
  const trapId = mode === "play" ? coachTrapId : "";
  const coachChoice = {
    family: coachFamily,
    variationId: coachVariationId,
    trapId,
  };

  function refresh() {
    setMessage(messageFor(coachChoice, game.history(), playerColor));
    setFen(game.fen());
  }

  // The side to move loses a second at a time. Looking back at an earlier
  // move pauses it, since nobody is thinking about the game then.
  useEffect(() => {
    if (!clocked || finished || reviewing) return;
    const timer = setInterval(() => {
      setClock((current) => {
        const index = game.turn() === "w" ? 0 : 1;
        const next: [number, number] = [...current];
        next[index] = Math.max(0, next[index] - 1);
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [clocked, finished, reviewing, fen, game]);

  // Finishing a line is the one thing Learn mode records, and the closing
  // move can be the coach's, so watch the position rather than the drop.
  useEffect(() => {
    if (mode !== "learn") return;
    const line = completedLine(coachFamily, coachVariationId, game.history());
    if (!line || recorded.current === line.id) return;
    recorded.current = line.id;
    // Only a lesson played from memory pushes the line further down the queue.
    const clean = recall && !helped;
    update((current) => ({
      ...current,
      lines: {
        ...current.lines,
        [line.id]: afterLesson(current.lines[line.id], clean),
      },
    }));
  }, [fen, mode, coachFamily, coachVariationId, game, recall, helped]);

  // A trap counts as practised once it is sprung or dodged.
  useEffect(() => {
    if (message !== "Trap set!" && message !== "You escaped!") return;
    const id = coachTrapId || hintTrapId;
    if (!id) return;
    update((current) =>
      current.traps.includes(id)
        ? current
        : { ...current, traps: [...current.traps, id] },
    );
  }, [message, coachTrapId, hintTrapId]);

  // Score each position the board reaches, for the bar and the move marks.
  useEffect(() => {
    if (finished || evals[fen] || pending.current.has(fen)) return;

    pending.current.add(fen);
    evaluate(fen).then((score) => {
      pending.current.delete(fen);
      setEvals((prev) => ({ ...prev, [fen]: score }));
    });
  }, [fen, evals, finished]);

  // The opponent replies whenever the position settles on its turn: the book
  // move while the line lasts, then Stockfish for the rest of the game.
  useEffect(() => {
    if (!started || playerTurn || game.isGameOver()) return;

    let active = true;
    const timer = setTimeout(async () => {
      const choice = {
        family: coachFamily,
        variationId: coachVariationId,
        trapId,
      };
      // A lesson follows its own line, so it plays out the same way each time.
      // In a drill the coach goes wrong on purpose instead.
      const mistake =
        mode === "learn" && drill && !answer ? deviationAt(game.fen()) : null;
      const book = mistake
        ? { move: mistake.san, name: "" }
        : mode === "learn"
          ? learnMove(coachFamily, coachVariationId, game.history())
          : resolveLine(choice, game.history(), true);
      let played = false;

      if (book) {
        played = game.moves().includes(book.move);
        if (played) game.move(book.move);
      }
      if (!played) {
        const best = await getBestMove(game.fen(), difficulty);
        if (!active || !best) return;
        playUciMove(game, best);
      }

      if (!active) return;
      const last = game.history({ verbose: true }).at(-1);
      if (last) play(game.isGameOver() ? "end" : soundFor(last));
      if (mode !== "learn") {
        setMessage(messageFor(choice, game.history(), playerColor));
      } else if (mistake && played) {
        setAnswer(mistake.reply);
        setCoachNote(
          `${mistake.san} instead, which ${mistake.club}% of club players choose. Find the best answer.`,
        );
      } else if (last) {
        setCoachNote(noteFor(last.before, last.san));
      }
      setFen(game.fen());
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    started,
    fen,
    playerTurn,
    mode,
    coachFamily,
    coachVariationId,
    trapId,
    difficulty,
    playerColor,
    drill,
    answer,
    game,
  ]);

  function handleStart() {
    reset();
    setStarted(true);
  }

  // Counted on the first move rather than on Start, so a game that was set up
  // and abandoned never lands in the record.
  function countGame() {
    if (counted.current || !coachFamily) return;
    counted.current = true;
    update((current) => ({
      ...current,
      games: {
        ...current.games,
        [coachFamily]: (current.games[coachFamily] ?? 0) + 1,
      },
    }));
  }

  // The review describes the game as it stood, so a new move retires it.
  function clearReview() {
    setReviewed(false);
    setReviewShare(0);
  }

  // One accuracy score per side, averaged over that side's moves.
  function accuracyOf(
    white: boolean,
    lookup: (fen: string) => Analysis | null,
  ) {
    const scores = moves
      .filter((move) => (move.color === "w") === white)
      .map((move) => {
        const before = lookup(move.before);
        const after = lookup(move.after);
        return before && after
          ? moveAccuracy(lostChance(move, before, after))
          : null;
      })
      .filter((value) => value !== null);

    if (scores.length === 0) return 0;
    return scores.reduce((sum, value) => sum + value, 0) / scores.length;
  }

  async function runReview() {
    if (moves.length === 0 || analysing) return;
    const run = reviewRun.current;
    setAnalysing(true);
    setReviewShare(0);

    const positions = [START_FEN, ...moves.map((move) => move.after)];
    const found: Record<string, Analysis> = {};
    for (let i = 0; i < positions.length; i++) {
      if (run !== reviewRun.current) return;
      const position = positions[i];
      if (!evals[position] && !terminalScore(position)) {
        found[position] = await evaluate(position);
      } else {
        // Positions scored during play return at once, so yield to let the
        // bar paint instead of finishing the whole loop in one frame.
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      setReviewShare((i + 1) / positions.length);
    }

    if (run !== reviewRun.current) return;

    const all = { ...evals, ...found };
    const lookup = (fen: string) => terminalScore(fen) ?? all[fen] ?? null;
    const mine = accuracyOf(playerColor === "white", lookup);

    // Keep the positions the player went wrong in, to ask again later.
    const blunders = moves
      .filter((move) => (move.color === "w") === (playerColor === "white"))
      .map((move) => {
        const before = lookup(move.before);
        const after = lookup(move.after);
        if (!before?.best || !after) return null;
        const lost = Math.round(lostChance(move, before, after));
        if (lost < 10) return null;
        const position = new Chess(move.before);
        const best = playUciMove(position, before.best);
        return best
          ? {
              fen: move.before,
              played: move.san,
              best: best.san,
              lost,
              motif: motifOf(move.before, before.best),
              streak: 0,
              due: Date.now(),
            }
          : null;
      })
      .filter((entry) => entry !== null);

    if (blunders.length > 0) {
      update((current) => {
        // The tally is kept for all time, so clearing the deck does not hide
        // an idea that keeps going wrong.
        const missed = { ...current.missed };
        for (const blunder of blunders) {
          if (!blunder.motif) continue;
          missed[blunder.motif] = (missed[blunder.motif] ?? 0) + 1;
        }
        return {
          ...current,
          missed,
          mistakes: [
            ...blunders,
            ...current.mistakes.filter(
              (old) => !blunders.some((fresh) => fresh.fen === old.fen),
            ),
          ].slice(0, 30),
        };
      });
    }

    setEvals((current) => ({ ...current, ...found }));
    setAnalysing(false);
    setReviewed(true);
    if (mine > 0) {
      update((current) => ({
        ...current,
        accuracy: [...current.accuracy, mine],
      }));
    }
  }

  // Jump to the position a mistake was played from, with the engine's choice.
  function jumpTo(ply: number) {
    setReviewIndex(ply);
    const before = scoreAt(moves[ply].before);
    setHint(before?.best ? uciSquares(before.best) : null);
  }

  function handleBack() {
    setHint(null);
    setReviewIndex(stepIndex(shown, moves.length, -1));
  }

  function handleForward() {
    setHint(null);
    setReviewIndex(stepIndex(shown, moves.length, 1));
  }

  // Jump to the position a move in the list led to.
  function showPly(ply: number) {
    setHint(null);
    setReviewIndex(ply + 1 >= moves.length ? null : ply + 1);
  }

  // Where the piece on a square can go, for moving by clicks.
  function movesFrom(square: string) {
    if (!playerTurn || reviewing || promotion) return [];
    return game
      .moves({ square: square as Square, verbose: true })
      .map((move) => ({ to: move.to, capture: Boolean(move.captured) }));
  }

  // Arrow keys step through the game, the way every board does.
  useEffect(() => {
    if (!started) return;

    function onKey(event: KeyboardEvent) {
      // Not while the opening search box has the keyboard.
      if ((event.target as HTMLElement).tagName === "INPUT") return;
      const delta = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!delta) return;
      setHint(null);
      setReviewIndex(stepIndex(shown, moves.length, delta));
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started, shown, moves.length]);

  function refuse() {
    if (practising.current) slipped.current = true;
    play("illegal");
    setShake((count) => count + 1);
    return false;
  }

  function tryMove(from: string, to: string, piece: string) {
    let move;
    try {
      move = game.move({ from, to, promotion: piece });
    } catch {
      return refuse();
    }

    // Learn mode holds you to the book until the line runs out; after that
    // the game carries on so you can see where the opening leads.
    if (mode === "learn") {
      const expected = answer
        ? [answer]
        : expectedMoves(
            coachFamily,
            coachVariationId,
            game.history().slice(0, -1),
          );
      if (expected.length > 0 && !expected.includes(move.san)) {
        game.undo();
        setYouNote(refusedFeedback(move.before, move.san, Boolean(answer)));
        setCoachNote("");
        // Most wrong moves are not known mistakes, so ask the engine what
        // this one costs and fill the answer in when it comes back.
        if (!mistakeFor(move.before, move.san)) explainMove(move);
        return refuse();
      }
      if (answer) {
        setYouNote({
          text: `${move.san} is the move. Well found.`,
          tone: "good",
        });
        setAnswer(null);
        setDrill(false);
        if (practising.current) {
          const fen = practising.current;
          // Found straight off, so it rests longer; otherwise it is back
          // tomorrow. It only leaves the deck once it is answered five times.
          const clean = !slipped.current && !helped;
          practising.current = "";
          update((current) => ({
            ...current,
            mistakes: current.mistakes.flatMap((old) =>
              old.fen === fen ? (afterMistake(old, clean) ?? []) : [old],
            ),
          }));
        }
      } else {
        setYouNote(playedFeedback(move.before, move.san));
      }
      setCoachNote("");
      setMessage("");
    }

    play(game.isGameOver() ? "end" : soundFor(move));
    setHint(null);
    setStats("");
    clearReview();
    countGame();
    if (clocked) {
      const index = move.color === "w" ? 0 : 1;
      setClock((current) => {
        const next: [number, number] = [...current];
        next[index] += limit.add;
        return next;
      });
    }
    if (mode !== "learn") refresh();
    else setFen(game.fen());
    return true;
  }

  // What a move off the line actually costs, scored after the fact.
  async function explainMove(move: Move) {
    asking.current = move.after;
    const [before, after] = await Promise.all([
      evaluate(move.before),
      evaluate(move.after),
    ]);
    if (asking.current !== move.after) return;
    const lost = Math.round(lostChance(move, before, after));
    if (lost < 5) return;
    setYouNote({
      text: `${move.san} gives away ${lost}% of the position.`,
      tone: "bad",
    });
  }

  function handleDrop(from: string, to: string) {
    if (!playerTurn || reviewing || promotion) return false;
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

  async function handleHint() {
    if (game.isGameOver()) return;
    setReviewIndex(null);
    if (mode === "learn") setHelped(true);

    if (mode === "learn") {
      const expected = expectedMoves(
        coachFamily,
        coachVariationId,
        game.history(),
      );
      const move = game
        .moves({ verbose: true })
        .find((option) => option.san === expected[0]);
      if (move) {
        setHint({ from: move.from, to: move.to });
        return;
      }
      // Line over: fall through and let the engine advise.
    }

    // Everywhere else the hint is the engine's first choice at full strength.
    setThinking(true);
    const analysis = await evaluate(game.fen());
    setThinking(false);
    const top = analysis.lines[0]?.uci ?? analysis.best;
    if (top) setHint(uciSquares(top));

    if (mode === "beat") {
      const best = await bestReply(game.fen(), playerColor);
      setStats(best ? describeStats(best) : "Stockfish's choice");
      return;
    }

    const trap = getTrap(hintTrapId);
    // When the coach is the one setting the trap, the note is the way out.
    const follow = !trap || playerColor === trap.side;
    if (trap) {
      setMessage(follow ? trap.note : `Escape: ${trap.note}`);
      return;
    }
    const book = resolveLine(
      { family: hintFamily, variationId: hintVariationId, trapId: hintTrapId },
      game.history(),
      false,
    );
    if (book) setMessage(book.name);
  }

  function reset() {
    game.reset();
    setReviewIndex(null);
    setHint(null);
    setPromotion(null);
    setMessage("");
    setStats("");
    setYouNote(null);
    setCoachNote("");
    setDrill(false);
    setAnswer(null);
    setHelped(false);
    setAnalysing(false);
    clearReview();
    setPlan("");
    setClock([limit.start, limit.start]);
    counted.current = false;
    recorded.current = "";
    practising.current = "";
    slipped.current = false;
    reviewRun.current += 1;
    setFen(game.fen());
  }

  // Carry a finished lesson straight into a game. The opening is the easy
  // half; the move after the last book move is where the lesson is lost.
  function playOn() {
    setMode("beat");
    setRecall(false);
    setDrill(false);
    setAnswer(null);
    setYouNote(null);
    setCoachNote("");
    setMessage("");
    setHint(null);
    setPlan(ideaFor(lessonFamily)?.plan ?? "");
    clearReview();
  }

  // Replay the line with the coach going wrong on purpose.
  function startDrill() {
    reset();
    setDrill(true);
    setYouNote({
      text: "Somewhere in this line I will play what club players really play. Find the answer.",
      tone: "note",
    });
  }

  // Straight from a weakness into the puzzles for it.
  function practise(motif: string) {
    setPractiseMotif(motif);
    setMode("tactics");
  }

  // Replay a position you went wrong in and ask for the move you missed.
  function startMistake(blunder: Blunder) {
    reset();
    game.load(blunder.fen);
    const side = game.turn() === "w" ? "white" : "black";
    setMode("learn");
    setCoachFamily("");
    setCoachVariationId("");
    setPlayerColor(side);
    setOrientation(side);
    setAnswer(blunder.best);
    practising.current = blunder.fen;
    setYouNote({
      text: `You played ${blunder.played} here, and it cost ${blunder.lost}%. Find the better move.`,
      tone: "note",
    });
    setFen(game.fen());
    setStarted(true);
  }

  // Start a lesson that has come round again, from the side that plays it.
  function reviewLine(id: string) {
    const family = getOpening(id)?.family ?? "";
    reset();
    setMode("learn");
    setCoachFamily(family);
    setCoachVariationId(id);
    setCoachTrapId("");
    setHintTrapId("");
    if (family) {
      setPlayerColor(sideOf(family));
      setOrientation(sideOf(family));
    }
    setRecall(true);
    setStarted(true);
  }

  // Back to the setup screen, the only way to pick a different opening.
  function exitGame() {
    reset();
    setStarted(false);
  }

  function flipBoard() {
    setOrientation(orientation === "white" ? "black" : "white");
  }

  // Undo the coach's reply too, so the player gets their own move back.
  function handleUndo() {
    game.undo();
    if (game.turn() !== playerColor[0]) game.undo();
    setReviewIndex(null);
    setHint(null);
    setPromotion(null);
    setMessage("");
    clearReview();
    setFen(game.fen());
  }

  // The pickers list one side's openings, so a choice can't survive a switch.
  function clearChoices() {
    setCoachFamily("");
    setCoachVariationId("");
    setHintFamily("");
    setHintVariationId("");
    setCoachTrapId("");
    setHintTrapId("");
  }

  function handleMode(next: Mode) {
    setMode(next);
    clearChoices();
    reset();
  }

  function handlePlayerColor(color: Color) {
    setPlayerColor(color);
    setOrientation(color);
    clearChoices();
    reset();
  }

  // The trap list follows the opening, so an old trap can't stay selected.
  function handleCoachFamily(family: string) {
    setCoachFamily(family);
    setCoachVariationId("");
    setCoachTrapId("");
    setHintTrapId("");
    reset();
  }

  function handleHintFamily(family: string) {
    setHintFamily(family);
    setHintVariationId("");
    setHintTrapId("");
  }

  function handleCoachVariationId(id: string) {
    setCoachVariationId(id);
    reset();
  }

  function status() {
    if (reviewing) {
      if (shown === 0) return "Reviewing the starting position";
      return `Reviewing move ${moveNumber(shown - 1)} of ${moveNumber(
        moves.length - 1,
      )}`;
    }
    if (flagged) {
      return flagged === playerColor
        ? "Your flag fell. The coach wins."
        : "The coach ran out of time. You win.";
    }
    if (game.isCheckmate())
      return game.turn() === "w" ? "Black wins." : "White wins.";
    if (game.isDraw()) return "Draw.";
    return playerTurn ? "Your move." : "Coach is thinking…";
  }

  // What the coach is actually playing right now.
  function variation() {
    const trap = getTrap(trapId);
    if (trap) return trap.name;
    const opening = getOpening(coachVariationId);
    if (opening) return opening.name;
    if (coachFamily) return currentVariation(coachFamily, game.history()) ?? "";
    return "";
  }

  function learnProgress() {
    if (mode !== "learn" || (!coachFamily && !coachVariationId)) return "";
    const history = game.history();
    if (expectedMoves(coachFamily, coachVariationId, history).length > 0) {
      const total = lineLength(coachFamily, coachVariationId, history);
      return `Move ${moveNumber(history.length)} of ${moveNumber(total - 1)}`;
    }
    return lineComplete(coachFamily, coachVariationId, history)
      ? "Line complete!"
      : "Out of book";
  }

  // Offered once a line is finished, and only when the coach has somewhere
  // to go wrong in it.
  function drillable() {
    if (mode !== "learn" || reviewing || reviewed || drill) return false;
    const history = game.history();
    return (
      lineComplete(coachFamily, coachVariationId, history) &&
      hasDrill(history, playerColor === "white")
    );
  }

  const canDrill = drillable();

  // A finished lesson leaves room in the panel to say what the line was for.
  const lessonFamily =
    coachFamily || getOpening(coachVariationId)?.family || "";
  const learnIdea =
    mode === "learn" &&
    !reviewed &&
    lineComplete(coachFamily, coachVariationId, game.history())
      ? ideaFor(lessonFamily)
      : null;

  const counts = (Object.keys(QUALITY) as Quality[])
    .map((quality) => [quality, qualities.filter((q) => q === quality).length])
    .filter(([, count]) => (count as number) > 0) as [Quality, number][];

  // The three moves that gave away the most, worst first.
  const mistakes: Mistake[] = moves
    .map((move, ply) => {
      const before = scoreAt(move.before);
      const after = scoreAt(move.after);
      const quality = qualities[ply];
      if (!before || !after || !quality) return null;
      return {
        ply,
        san: move.san,
        white: move.color === "w",
        quality,
        lost: lostChance(move, before, after),
      };
    })
    .filter((entry) => entry !== null)
    .filter((entry) => entry.lost >= 5)
    .sort((a, b) => b.lost - a.lost)
    .slice(0, 3);

  // Learn mode has nothing to teach without a line.
  const canStart = mode !== "learn" || Boolean(coachFamily || coachVariationId);

  // Tactics is its own board and panel, with none of the opening machinery.
  if (mode === "tactics") {
    return (
      <Tactics
        mode={mode}
        progress={progress}
        startPattern={practiseMotif}
        onMode={handleMode}
      />
    );
  }

  const settings = (
    <Settings
      mode={mode}
      playerColor={playerColor}
      difficulty={difficulty}
      coachFamily={coachFamily}
      coachVariationId={coachVariationId}
      hintFamily={hintFamily}
      hintVariationId={hintVariationId}
      coachTrapId={coachTrapId}
      hintTrapId={hintTrapId}
      doneLines={Object.keys(progress.lines)}
      recall={recall}
      control={control}
      onMode={handleMode}
      onPlayerColor={handlePlayerColor}
      onDifficulty={setDifficulty}
      onCoachFamily={handleCoachFamily}
      onCoachVariationId={handleCoachVariationId}
      onHintFamily={handleHintFamily}
      onHintVariationId={setHintVariationId}
      onCoachTrapId={setCoachTrapId}
      onHintTrapId={setHintTrapId}
      onRecall={setRecall}
      onControl={setControl}
    />
  );

  return (
    <>
      <main
        className={`flex w-full flex-col px-4 pt-4 sm:px-6 lg:h-dvh lg:overflow-hidden lg:py-5 ${
          started ? "pb-28 lg:pb-6" : "pb-8"
        }`}
      >
        <div className="grid items-start gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-stretch lg:gap-6">
          <div className="-mx-4 sm:mx-auto sm:w-full sm:max-w-xl lg:mx-0 lg:w-full lg:max-w-none">
            <BoardFrame
              onSettings={() => setLookOpen(true)}
              evalBar={
                showBar && (
                  <EvalBar
                    score={shownScore && shownScore.score}
                    orientation={orientation}
                    vertical
                  />
                )
              }
              wideBar={
                showBar && (
                  <EvalBar
                    score={shownScore && shownScore.score}
                    orientation={orientation}
                  />
                )
              }
            >
              <Board
                fen={viewFen}
                orientation={orientation}
                hint={hint}
                lastMove={lastMove}
                checkSquare={checkSquare}
                marks={look.qualityIcons ? marks : []}
                shake={shake}
                interactive={started && !reviewing && !flagged}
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
                {(variation() || learnProgress()) && (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {variation() && (
                      <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs font-medium ring-1 ring-white/10 ring-inset">
                        {variation()}
                      </span>
                    )}
                    {learnProgress() && (
                      <span className="bg-primary/15 text-primary rounded-full px-3 py-1.5 text-xs font-semibold">
                        {learnProgress()}
                      </span>
                    )}
                  </div>
                )}
                {clocked && (
                  <Clock
                    white={clock[0]}
                    black={clock[1]}
                    turn={game.turn()}
                    orientation={orientation}
                  />
                )}
                {learnIdea && <IdeaCard idea={learnIdea} />}
                {learnIdea && (
                  <PanelButton label="Play on from here" onClick={playOn} />
                )}
                {plan && (
                  <p className="text-text-secondary rounded-2xl bg-white/5 p-3 text-xs leading-relaxed ring-1 ring-white/10 ring-inset">
                    Your plan: {plan}
                  </p>
                )}
                <CoachCard you={youNote} coach={coachNote} />
                {canDrill && (
                  <PanelButton
                    label="Drill the deviations"
                    onClick={startDrill}
                  />
                )}
                <PlayPanel
                  suggestions={lessonMoves.length > 0 ? book : advice}
                  suggestionTitle={
                    lessonMoves.length > 1
                      ? "Play one of these"
                      : lessonMoves.length === 1
                        ? "Your move in this line"
                        : "Your best replies"
                  }
                  history={game.history()}
                  current={shown - 1}
                  qualities={showQuality && look.qualityIcons ? qualities : []}
                  stats={stats}
                  status={status()}
                  message={message}
                  thinking={thinking}
                  hideHint={noHelp && mode === "learn"}
                  canBack={shown > 0}
                  canForward={reviewing}
                  onHint={handleHint}
                  onBack={handleBack}
                  onForward={handleForward}
                  onUndo={handleUndo}
                  onFlip={flipBoard}
                  onSelect={showPly}
                />
                <ReviewPanel
                  running={analysing}
                  share={reviewShare}
                  ready={reviewed}
                  whiteAccuracy={accuracyOf(true, scoreAt)}
                  blackAccuracy={accuracyOf(false, scoreAt)}
                  counts={counts}
                  mistakes={mistakes}
                  onRun={runReview}
                  onJump={jumpTo}
                />
                <div className="flex gap-2">
                  <PanelButton label="Reset" onClick={reset} />
                  <PanelButton label="Change opening" onClick={exitGame} />
                </div>
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col gap-5">
                {/* Settings take the slack; Start stays pinned below them. */}
                <div className="scroll-soft flex min-h-0 flex-1 flex-col gap-5 lg:overflow-y-auto">
                  {settings}
                  <Section title="Progress">
                    <ProgressSection
                      progress={progress}
                      onReview={reviewLine}
                      onDrill={startMistake}
                      onPractise={practise}
                      onReset={resetProgress}
                    />
                  </Section>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <StartButton
                    label="Start game"
                    disabled={!canStart}
                    onClick={handleStart}
                  />
                  {!canStart && (
                    <p className="text-text-secondary text-center text-xs">
                      Pick an opening to learn first.
                    </p>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>

      {started && (
        <ActionBar
          thinking={thinking}
          hideHint={noHelp && mode === "learn"}
          canBack={shown > 0}
          canForward={reviewing}
          onHint={handleHint}
          onBack={handleBack}
          onForward={handleForward}
          onMenu={() => setMenuOpen(true)}
        />
      )}

      <BoardSettings
        open={lookOpen}
        settings={look}
        sound={sound}
        onClose={() => setLookOpen(false)}
        onSound={setSoundOn}
      />

      <Drawer
        open={menuOpen}
        title="Settings"
        onClose={() => setMenuOpen(false)}
      >
        {settings}
        <PanelButton
          label="Board settings"
          onClick={() => {
            setMenuOpen(false);
            setLookOpen(true);
          }}
        />
        {/* Phones only: on desktop these sit in the panel. */}
        <div className="lg:hidden">
          <Controls onNewGame={reset} onUndo={handleUndo} onFlip={flipBoard} />
        </div>
      </Drawer>
    </>
  );
}
