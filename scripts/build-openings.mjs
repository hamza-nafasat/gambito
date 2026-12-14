// Rebuilds data/openings.json from the Lichess chess-openings TSV files.
// Run: node scripts/build-openings.mjs

import { writeFileSync } from "node:fs";
import { Chess } from "chess.js";

const BASE =
  "https://raw.githubusercontent.com/lichess-org/chess-openings/master";
const FILES = ["a", "b", "c", "d", "e"];

function toSanMoves(pgn) {
  return pgn
    .replace(/\d+\.(\.\.)?/g, " ")
    .trim()
    .split(/\s+/);
}

function toId(eco, name) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${eco.toLowerCase()}-${slug}`;
}

function isLegal(moves) {
  const game = new Chess();
  try {
    for (const san of moves) game.move(san);
    return true;
  } catch {
    return false;
  }
}

// Lichess lists some names more than once, with different move orders.
// Keep the longest line for each name so the coach has the most book to follow.
const byId = new Map();
let illegal = 0;

for (const file of FILES) {
  const response = await fetch(`${BASE}/${file}.tsv`);
  if (!response.ok) throw new Error(`Could not download ${file}.tsv`);
  const rows = (await response.text()).trim().split("\n").slice(1);

  for (const row of rows) {
    const [eco, name, pgn] = row.split("\t");
    if (!eco || !name || !pgn) continue;

    const moves = toSanMoves(pgn);
    const id = toId(eco, name);
    if (!isLegal(moves)) {
      illegal++;
      continue;
    }

    const existing = byId.get(id);
    if (existing && existing.moves.length >= moves.length) continue;
    byId.set(id, { id, eco, name, family: name.split(":")[0].trim(), moves });
  }
}

const openings = [...byId.values()].sort((a, b) =>
  a.name.localeCompare(b.name),
);
writeFileSync("data/openings.json", JSON.stringify(openings));

const families = new Set(openings.map((opening) => opening.family));
console.log(
  `${openings.length} openings, ${families.size} families, ${illegal} illegal lines dropped`,
);
