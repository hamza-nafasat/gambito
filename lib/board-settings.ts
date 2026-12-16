// Everything the board looks and feels like, kept in one place so every mode
// reads the same settings and a change shows up at once.
export type Settings = {
  pieces: "classic" | "bold" | "mono" | "wood";
  board: "wood" | "green" | "blue" | "grey" | "walnut";
  coordinates: "squares" | "inside" | "outside";
  notation: "letters" | "figurine";
  animation: "none" | "quick" | "medium" | "slow";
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
  animation: "medium",
  lastMove: true,
  legalMoves: true,
  evalBar: true,
  qualityIcons: true,
};

// Light and dark squares, named the way a player would name them. Flat
// colours only, so every board stays clean and easy to read.
export type Board = {
  name: string;
  light: string;
  dark: string;
};

export const BOARDS: Record<Settings["board"], Board> = {
  wood: { name: "Wood", light: "#e8cfa9", dark: "#b58863" },
  walnut: { name: "Walnut", light: "#dcc0a0", dark: "#7a5230" },
  green: { name: "Green", light: "#eeeed2", dark: "#769656" },
  blue: { name: "Blue", light: "#dee3e6", dark: "#8ca2ad" },
  grey: { name: "Grey", light: "#dcdcdc", dark: "#8f8f8f" },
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
  quick: 130,
  medium: 220,
  slow: 340,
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
    // A store written before these choices were renamed can hold a name that
    // no longer exists, which would leave the board with no setting at all.
    if (!COORDINATES.some(([value]) => value === saved.coordinates)) {
      saved.coordinates = DEFAULTS.coordinates;
    }
    if (!(saved.animation in SPEEDS)) saved.animation = DEFAULTS.animation;
    return saved;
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
