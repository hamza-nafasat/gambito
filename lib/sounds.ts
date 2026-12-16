export type Sound =
  "move" | "capture" | "check" | "castle" | "promote" | "end" | "illegal";

// Short notes: frequency in Hz, start offset and length in ms, wave shape.
type Note = [freq: number, at: number, ms: number, wave?: OscillatorType];

const NOTES: Record<Sound, Note[]> = {
  move: [[320, 0, 70]],
  capture: [[180, 0, 90, "square"]],
  check: [
    [660, 0, 80],
    [880, 90, 110],
  ],
  castle: [
    [300, 0, 70],
    [300, 90, 70],
  ],
  promote: [
    [520, 0, 80],
    [700, 70, 80],
    [880, 140, 140],
  ],
  end: [
    [523, 0, 180],
    [659, 0, 180],
    [784, 0, 260],
  ],
  illegal: [[120, 0, 130, "sawtooth"]],
};

const KEY = "gambito-sound";
const OLD_KEY = "opensage-sound";
let context: AudioContext | null = null;
let on: boolean | null = null;
const listeners = new Set<() => void>();

function read() {
  try {
    return (localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY)) !== "off";
  } catch {
    return true;
  }
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function soundOn() {
  on = on ?? read();
  return on;
}

// The server cannot know the setting, so it renders sound on.
export function serverSound() {
  return true;
}

export function setSoundOn(next: boolean) {
  on = next;
  try {
    localStorage.setItem(KEY, next ? "on" : "off");
  } catch {
    // A blocked store only costs the setting, so carry on.
  }
  for (const listener of listeners) listener();
}

// Sounds are built here rather than shipped as files, so the app carries no
// third-party audio licence.
export function play(sound: Sound) {
  if (!soundOn()) return;

  try {
    context = context ?? new AudioContext();
    if (context.state === "suspended") context.resume();

    for (const [freq, at, ms, wave] of NOTES[sound]) {
      const start = context.currentTime + at / 1000;
      const end = start + ms / 1000;
      const osc = context.createOscillator();
      const gain = context.createGain();

      osc.type = wave ?? "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(gain).connect(context.destination);
      osc.start(start);
      osc.stop(end);
    }
  } catch {
    // Audio is a nicety; never let it break a move.
  }
}

// Which sound a finished move deserves.
export function soundFor(move: {
  captured?: string;
  promotion?: string;
  san: string;
}) {
  if (move.promotion) return "promote";
  if (move.san.startsWith("O-O")) return "castle";
  if (move.san.includes("+")) return "check";
  return move.captured ? "capture" : "move";
}
