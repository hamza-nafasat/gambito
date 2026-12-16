"use client";

import { useState } from "react";
import Modal from "./Modal";
import Toggle from "./Toggle";
import {
  BOARDS,
  PIECE_STYLES,
  setSetting,
  type Settings,
} from "@/lib/board-settings";
import type { Difficulty } from "@/lib/stockfish";

export type EngineOptions = {
  difficulty: Difficulty;
  recall: boolean;
  onDifficulty: (value: Difficulty) => void;
  onRecall: (value: boolean) => void;
};

type Props = {
  open: boolean;
  settings: Settings;
  sound: boolean;
  engine?: EngineOptions;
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
            <option key={option.value} value={option.value} className="bg-panel">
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
  const [, light, dark] = BOARDS[board];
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
              style={{ backgroundColor: even ? light : dark }}
            />
          );
        })}
      </div>
    </div>
  );
}

const TABS = ["Board", "Interface", "Engine"] as const;

export default function BoardSettings(props: Props) {
  const { settings, engine } = props;
  const [tab, setTab] = useState<(typeof TABS)[number]>("Board");
  const tabs = engine ? TABS : TABS.filter((name) => name !== "Engine");

  return (
    <Modal open={props.open} title="Settings" onClose={props.onClose}>
      <div className="mb-5 flex rounded-full bg-white/5 p-1 ring-1 ring-white/10 ring-inset">
        {tabs.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setTab(name)}
            className={`focus-visible:ring-primary/70 min-h-10 flex-1 rounded-full px-3 text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none ${
              tab === name
                ? "bg-primary font-semibold text-black"
                : "text-text-secondary hover:text-white"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {tab === "Board" && (
        <div className="animate-rise flex flex-col gap-1">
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
            options={Object.entries(BOARDS).map(([value, [label]]) => ({
              value,
              label,
            }))}
            onChange={(value) => setSetting("board", value as Settings["board"])}
          />
          <Row
            label="Coordinates"
            value={settings.coordinates}
            options={[
              { value: "squares", label: "Every square" },
              { value: "edges", label: "Edges only" },
              { value: "off", label: "Off" },
            ]}
            onChange={(value) =>
              setSetting("coordinates", value as Settings["coordinates"])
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
          <Toggle label="Play sounds" on={props.sound} onChange={props.onSound} />
          <p className="text-text-secondary mt-3 text-xs">
            Piece styles are drawn from the board&apos;s own artwork, so nothing
            here depends on another site&apos;s set.
          </p>
        </div>
      )}

      {tab === "Interface" && (
        <div className="animate-rise flex flex-col gap-1">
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
        </div>
      )}

      {tab === "Engine" && engine && (
        <div className="animate-rise flex flex-col gap-1">
          <Row
            label="Difficulty"
            value={engine.difficulty}
            options={[
              { value: "easy", label: "Easy" },
              { value: "medium", label: "Medium" },
              { value: "hard", label: "Hard" },
            ]}
            onChange={(value) => engine.onDifficulty(value as Difficulty)}
          />
          <Toggle
            label="Test me (no hints)"
            on={engine.recall}
            onChange={engine.onRecall}
          />
          <p className="text-text-secondary mt-3 text-xs">
            The hint arrow always points at the engine&apos;s first choice,
            except in Learn mode, where it follows the line you are studying.
          </p>
        </div>
      )}
    </Modal>
  );
}
