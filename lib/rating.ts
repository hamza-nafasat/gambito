// The player's puzzle rating, moved after every answer the way chess ratings
// are: a win over a harder puzzle is worth more than one over an easy puzzle.
// K falls as the count grows, so early puzzles find the level quickly and
// later ones only nudge it.
function kFactor(solves: number) {
  if (solves < 20) return 40;
  if (solves < 60) return 24;
  return 16;
}

export function nextRating(
  player: number,
  puzzle: number,
  solves: number,
  solved: boolean,
) {
  const expected = 1 / (1 + 10 ** ((puzzle - player) / 400));
  const moved = kFactor(solves) * ((solved ? 1 : 0) - expected);
  return Math.round(player + moved);
}
