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

// Light and dark squares, named the way a player would name them. The wooden
// ones carry a grain; the painted ones are flat.
export type Board = {
  name: string;
  light: string;
  dark: string;
  grain?: boolean;
};

export const BOARDS: Record<Settings["board"], Board> = {
  wood: { name: "Wood", light: "#d9b586", dark: "#9a6b43", grain: true },
  walnut: { name: "Walnut", light: "#d8b48c", dark: "#5c4033", grain: true },
  green: { name: "Green", light: "#eeeed2", dark: "#769656" },
  blue: { name: "Blue", light: "#dee3e6", dark: "#8ca2ad" },
  grey: { name: "Grey", light: "#dcdcdc", dark: "#8f8f8f" },
};

// Grain drawn with gradients: two spacings so the lines never line up.
export const GRAIN =
  "repeating-linear-gradient(90deg, rgba(0,0,0,0.045) 0 1px, transparent 1px 9px)," +
  "repeating-linear-gradient(90deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 14px)," +
  "repeating-linear-gradient(90deg, rgba(0,0,0,0.03) 0 2px, transparent 2px 23px)";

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

const KEY = "gambito-board";
const OLD_KEY = "opensage-board";
let current: Settings | null = null;
const listeners = new Set<() => void>();

function read(): Settings {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY);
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
