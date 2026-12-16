"use client";

import Modal from "./Modal";
import Toggle from "./Toggle";
import {
  BOARDS,
  COORDINATES,
  GRAIN,
  PIECE_STYLES,
  setSetting,
  type Settings,
} from "@/lib/board-settings";
type Props = {
  open: boolean;
  settings: Settings;
  sound: boolean;
  onClose: () => void;
  onSound: (value: boolean) => void;
};

type Choice = { value: string; label: string };

function Row({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Choice[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex min-h-12 items-center justify-between gap-4">
      <span className="text-sm">{label}</span>
      <div className="relative w-44 shrink-0">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="focus-visible:ring-primary/70 min-h-11 w-full appearance-none rounded-xl bg-white/5 px-3 pr-9 text-sm ring-1 ring-white/10 ring-inset transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-panel"
            >
              {option.label}
            </option>
          ))}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="text-text-secondary pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2"
        >
          <path
            d="M5 8l5 5 5-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </label>
  );
}

// A strip of the chosen board, so a theme can be judged before picking it.
function Preview({ board }: { board: Settings["board"] }) {
  const { light, dark, grain } = BOARDS[board];
  return (
    <div className="mb-5 flex justify-center">
      <div className="grid w-44 grid-cols-8 overflow-hidden rounded-lg ring-1 ring-white/10 ring-inset">
        {Array.from({ length: 24 }, (_, index) => {
          const row = Math.floor(index / 8);
          const even = (row + index) % 2 === 0;
          return (
            <div
              key={index}
              className="aspect-square transition-colors duration-200"
              style={{
                backgroundColor: even ? light : dark,
                backgroundImage: grain ? GRAIN : undefined,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function BoardSettings(props: Props) {
  const { settings } = props;

  return (
    <Modal open={props.open} title="Board settings" onClose={props.onClose}>
      <div className="flex flex-col gap-1">
        <Preview board={settings.board} />
        <Row
          label="Pieces"
          value={settings.pieces}
          options={PIECE_STYLES.map(([value, label]) => ({ value, label }))}
          onChange={(value) =>
            setSetting("pieces", value as Settings["pieces"])
          }
        />
        <Row
          label="Board"
          value={settings.board}
          options={Object.entries(BOARDS).map(([value, board]) => ({
            value,
            label: board.name,
          }))}
          onChange={(value) => setSetting("board", value as Settings["board"])}
        />
        <Row
          label="Coordinates"
          value={settings.coordinates}
          options={COORDINATES.map(([value, label]) => ({ value, label }))}
          onChange={(value) =>
            setSetting("coordinates", value as Settings["coordinates"])
          }
        />
        <Row
          label="Piece notation"
          value={settings.notation}
          options={[
            { value: "figurine", label: "Figurine" },
            { value: "letters", label: "Letters" },
          ]}
          onChange={(value) =>
            setSetting("notation", value as Settings["notation"])
          }
        />
        <Row
          label="Piece animations"
          value={settings.animation}
          options={[
            { value: "dynamic", label: "Dynamic" },
            { value: "quick", label: "Quick" },
            { value: "none", label: "None" },
          ]}
          onChange={(value) =>
            setSetting("animation", value as Settings["animation"])
          }
        />
        <Toggle
          label="Highlight last move"
          on={settings.lastMove}
          onChange={(value) => setSetting("lastMove", value)}
        />
        <Toggle
          label="Show legal moves"
          on={settings.legalMoves}
          onChange={(value) => setSetting("legalMoves", value)}
        />
        <Toggle
          label="Evaluation bar"
          on={settings.evalBar}
          onChange={(value) => setSetting("evalBar", value)}
        />
        <Toggle
          label="Move quality icons"
          on={settings.qualityIcons}
          onChange={(value) => setSetting("qualityIcons", value)}
        />
        <Toggle label="Play sounds" on={props.sound} onChange={props.onSound} />
        <p className="text-text-secondary mt-3 text-xs">
          Piece styles are drawn from the board&apos;s own artwork, so nothing
          here depends on another site&apos;s set.
        </p>
      </div>
    </Modal>
  );
}
