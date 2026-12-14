// Validates every line in data/traps.json with chess.js and rewrites the file
// without the bad ones. Run: node scripts/check-traps.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";

const traps = JSON.parse(readFileSync("data/traps.json", "utf8"));
const good = [];

function checkLine(moves) {
  const game = new Chess();

  for (const san of moves) {
    try {
      game.move(san);
    } catch {
      return `illegal move ${san}`;
    }
    // chess.js accepts "Nd6#" even when it is not mate, so check the suffix.
    if (san.endsWith("#") && !game.isCheckmate()) return `${san} is not mate`;
    if (san.endsWith("+") && !game.isCheck()) return `${san} is not check`;
  }
  return "";
}

for (const trap of traps) {
  const problem =
    checkLine(trap.moves) ||
    (trap.moves.includes(trap.keyMove)
      ? ""
      : `key move ${trap.keyMove} is not in the line`);

  if (problem) {
    console.log(`DROPPED ${trap.name}: ${problem}`);
    continue;
  }
  good.push(trap);
}

writeFileSync("data/traps.json", JSON.stringify(good, null, 2));
console.log(`${good.length} of ${traps.length} trap lines are valid`);
