// Time controls for a game against the coach, and the per-puzzle limit in
// Tactics. Seconds in, so the page only deals in whole numbers.
export type TimeControl = { id: string; label: string; start: number; add: number };

export const TIME_CONTROLS: TimeControl[] = [
  { id: "off", label: "No clock", start: 0, add: 0 },
  { id: "5+0", label: "5 + 0", start: 300, add: 0 },
  { id: "3+2", label: "3 + 2", start: 180, add: 2 },
];

export function controlById(id: string) {
  return TIME_CONTROLS.find((control) => control.id === id) ?? TIME_CONTROLS[0];
}

// How long a puzzle gets before it counts as missed.
export const PUZZLE_SECONDS = 30;

export function clockText(seconds: number) {
  const left = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(left / 60);
  const rest = left % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}
