import { Chess } from "chess.js";
import { deviationAt, mistakeFor, noteFor, trapAt } from "./coach";

export type Feedback = { text: string; tone: "good" | "bad" | "note" };

// Why a move was turned down. When club players are known to make it, say what
// it costs and what answers it; otherwise it is simply not this line.
export function refusedFeedback(
  fen: string,
  san: string,
  drilling: boolean,
): Feedback {
  const mistake = mistakeFor(fen, san);
  if (!mistake) {
    const text = drilling
      ? `${san} is not the best answer here.`
      : `${san} is not the move in this line.`;
    return { text, tone: "bad" };
  }
  const punish = mistake.reply ? ` ${mistake.reply} punishes it.` : "";
  return {
    text: `${san} gives away ${mistake.lost}% of the position.${punish} ${mistake.club}% of club players play it here.`,
    tone: "bad",
  };
}

// What the move that was just played is for, and whether it stepped past the
// mistake most people make in that position.
export function playedFeedback(fen: string, san: string): Feedback | null {
  const note = noteFor(fen, san);
  const trap = trapAt(fen);
  if (trap && trap.san !== san) {
    return {
      text: `${note} ${trap.club}% of club players go wrong here with ${trap.san}.`.trim(),
      tone: "good",
    };
  }
  return note ? { text: note, tone: "note" } : null;
}

// Whether a line is worth drilling at all: the button only shows up when the
// coach has somewhere to go wrong.
export function hasDrill(moves: string[], playerWhite: boolean) {
  const game = new Chess();
  for (const san of moves) {
    const coachToMove = (game.turn() === "w") !== playerWhite;
    if (coachToMove && deviationAt(game.fen())) return true;
    game.move(san);
  }
  return false;
}
