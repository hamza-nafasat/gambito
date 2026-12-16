// Everything the board looks and feels like, kept in one place so every mode
// reads the same settings and a change shows up at once.
export type Settings = {
  pieces: "classic" | "bold" | "mono" | "wood";
  board: "wood" | "green" | "blue" | "grey" | "walnut";
  coordinates: "squares" | "inside" | "outside";
  notation: "letters" | "figurine";
  animation: "none" | "quick" | "dynamic";
  lastMove: boolean;
  legalMoves: boolean;
  evalBar: boolean;
  qualityIcons: boolean;
};

export const DEFAULTS: Settings = {
  pieces: "classic",
  board: "wood",
  coordinates: "squares",
  notation: "figurine",
  animation: "dynamic",
  lastMove: true,
  legalMoves: true,
  evalBar: true,
  qualityIcons: true,
};

// Light and dark squares, named the way a player would name them.
export const BOARDS: Record<Settings["board"], [string, string, string]> = {
  wood: ["Wood", "#c9aa74", "#825b37"],
  green: ["Green", "#eeeed2", "#769656"],
  blue: ["Blue", "#dee3e6", "#8ca2ad"],
  grey: ["Grey", "#dcdcdc", "#8f8f8f"],
  walnut: ["Walnut", "#d8b48c", "#5c4033"],
};

export const COORDINATES: [Settings["coordinates"], string][] = [
  ["squares", "Every square"],
  ["inside", "Inside"],
  ["outside", "Outside"],
];

export const PIECE_STYLES: [Settings["pieces"], string][] = [
  ["classic", "Classic"],
  ["bold", "Bold"],
  ["mono", "Mono"],
  ["wood", "Warm"],
];

export const SPEEDS: Record<Settings["animation"], number> = {
  none: 0,
  quick: 110,
  dynamic: 190,
};

const KEY = "opensage-board";
let current: Settings | null = null;
const listeners = new Set<() => void>();

function read(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const saved: Settings = { ...DEFAULTS, ...JSON.parse(raw) };
    // A store written before the coordinate choices changed can hold a name
    // that no longer exists.
    const known = COORDINATES.some(([value]) => value === saved.coordinates);
    return known ? saved : { ...saved, coordinates: DEFAULTS.coordinates };
  } catch {
    return DEFAULTS;
  }
}

export function subscribeSettings(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function settings() {
  current = current ?? read();
  return current;
}

// The server has no store, so it renders the defaults.
export function serverSettings() {
  return DEFAULTS;
}

export function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  current = { ...settings(), [key]: value };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // A blocked store only costs the setting, so carry on.
  }
  for (const listener of listeners) listener();
}
