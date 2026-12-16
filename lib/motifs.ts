import { Chess } from "chess.js";
import type { Square } from "chess.js";

// What a move was about, named the way the puzzle motifs are. Used to say
// which ideas keep costing the player, so a near miss is better than nothing.
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 };
const FILES = "abcdefgh";

// The directions each line piece slides in.
const STEPS: Record<string, number[][]> = {
  b: [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  r: [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
  q: [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
};

function squareAt(file: number, rank: number) {
  if (file < 0 || file > 7 || rank < 1 || rank > 8) return null;
  return `${FILES[file]}${rank}` as Square;
}

// The first two men a piece runs into along one direction.
function along(game: Chess, from: string, step: number[]) {
  let file = FILES.indexOf(from[0]);
  let rank = Number(from[1]);
  const found = [];
  while (found.length < 2) {
    file += step[0];
    rank += step[1];
    const square = squareAt(file, rank);
    if (!square) break;
    const piece = game.get(square);
    if (piece) found.push({ square, ...piece });
  }
  return found;
}

function men(game: Chess, colour: "w" | "b") {
  return game
    .board()
    .flat()
    .flatMap((cell) => (cell && cell.color === colour ? [cell] : []));
}

// The enemy men a square attacks.
function hits(game: Chess, from: string, mover: "w" | "b") {
  const enemy = mover === "w" ? "b" : "w";
  return men(game, enemy).filter((target) =>
    game.attackers(target.square, mover).includes(from as Square),
  );
}

// Pins and skewers a side holds: a line piece seeing through one enemy man to
// another. Which of the two it is depends on which one is worth more. Keyed
// by the pair of men, so the same line can be recognised after a move.
function pierced(game: Chess, colour: "w" | "b") {
  const found = new Map<string, string>();
  for (const piece of men(game, colour)) {
    for (const step of STEPS[piece.type] ?? []) {
      const [near, far] = along(game, piece.square, step);
      if (!near || !far) continue;
      if (near.color === colour || far.color === colour) continue;
      const kind = VALUE[far.type] >= VALUE[near.type] ? "pin" : "skewer";
      found.set(`${near.square} ${far.square}`, kind);
    }
  }
  return found;
}

// A piece with nowhere safe to go, which is what makes it trapped.
function trapped(game: Chess, colour: "w" | "b") {
  return men(game, colour).some((piece) => {
    if (piece.type === "p" || piece.type === "k") return false;
    if (VALUE[piece.type] < 3) return false;
    const enemy = colour === "w" ? "b" : "w";
    if (game.attackers(piece.square, enemy).length === 0) return false;
    const escapes = new Chess(game.fen().replace(` ${game.turn()} `, ` ${colour} `));
    return escapes
      .moves({ square: piece.square, verbose: true })
      .every((move) => escapes.attackers(move.to, enemy).length > 0);
  });
}

export function motifOf(fen: string, uci: string) {
  const game = new Chess(fen);
  const mover = game.turn();
  const enemy = mover === "w" ? "b" : "w";
  const before = pierced(game, mover);

  let move;
  try {
    move = game.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.slice(4) || undefined,
    });
  } catch {
    return "";
  }

  if (game.isCheckmate()) {
    const king = men(game, enemy).find((piece) => piece.type === "k");
    const home = enemy === "w" ? "1" : "8";
    return king?.square[1] === home ? "backRankMate" : "mateIn1";
  }

  // A fork needs two men worth taking, not just two men: the king, something
  // dearer than the piece attacking it, or anything left undefended.
  const forked = hits(game, move.to, mover).filter(
    (target) =>
      target.type === "k" ||
      VALUE[target.type] >= VALUE[move.piece] ||
      game.attackers(target.square, enemy).length === 0,
  );
  if (forked.length >= 2) return "fork";

  // A pin or skewer only counts when this move is what made it.
  for (const [line, kind] of pierced(game, mover)) {
    if (!before.has(line)) return kind;
  }

  if (move.captured) {
    const was = new Chess(fen);
    // Taking the man that held the defence up, or one nobody was defending.
    const guarded = men(was, enemy).some(
      (piece) =>
        piece.square !== move.to &&
        was.attackers(piece.square, enemy).includes(move.to as Square),
    );
    if (guarded) return "capturingDefender";
    if (was.attackers(move.to as Square, enemy).length === 0) {
      return "hangingPiece";
    }
  }

  if (move.promotion) return "advancedPawn";
  if (trapped(game, enemy) && !trapped(new Chess(fen), enemy)) {
    return "trappedPiece";
  }

  // The piece left a line open behind it for someone else to use.
  const opened = STEPS.q.some((step) => {
    const [first] = along(game, move.from, step);
    if (!first || first.color !== mover) return false;
    if (!STEPS[first.type]) return false;
    const back = [-step[0], -step[1]];
    const [facing] = along(game, move.from, back);
    return Boolean(facing && facing.color === enemy && VALUE[facing.type] >= 3);
  });
  if (opened) return "discoveredAttack";

  return "quietMove";
}
