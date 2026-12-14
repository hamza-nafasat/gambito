"use client";

import { useMemo, useState } from "react";
import StrengthBar from "./StrengthBar";

export type PickerItem = {
  id: string;
  name: string;
  tag?: string;
  done?: boolean;
  strength?: number;
};

type Props = {
  label: string;
  value: string;
  items: PickerItem[];
  emptyLabel: string;
  onChange: (id: string) => void;
};

const MAX_SHOWN = 60;

export default function Picker({
  label,
  value,
  items,
  emptyLabel,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = items.find((item) => item.id === value);

  const shown = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return items.slice(0, MAX_SHOWN);
    return items
      .filter(
        (item) =>
          item.name.toLowerCase().includes(text) ||
          item.tag?.toLowerCase().includes(text),
      )
      .slice(0, MAX_SHOWN);
  }, [items, query]);

  function pick(id: string) {
    onChange(id);
    setOpen(false);
    setQuery("");
  }

  function row(item: PickerItem) {
    const { id, name, tag, done, strength } = item;
    const active = id === value;
    return (
      <button
        key={id || "none"}
        type="button"
        onClick={() => pick(id)}
        className={`flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm transition-colors duration-150 hover:bg-white/10 ${
          active ? "text-primary font-medium" : ""
        }`}
      >
        {done && <span className="text-primary shrink-0">✓</span>}
        <span className="truncate">{name}</span>
        {tag && (
          <span className="text-text-secondary ml-auto shrink-0 text-[11px] tracking-wide">
            {tag}
          </span>
        )}
        {strength !== undefined && (
          <span className="ml-auto">
            <StrengthBar value={strength} />
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="relative">
      <span className="text-text-secondary mb-2 block text-[11px] font-medium tracking-[0.08em] uppercase">
        {label}
      </span>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="focus-visible:ring-primary/70 flex min-h-11 w-full items-center gap-2 rounded-2xl bg-white/5 px-4 text-left text-sm ring-1 ring-white/10 ring-inset transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:outline-none"
      >
        <span className={`truncate ${selected ? "" : "text-text-secondary"}`}>
          {selected ? selected.name : emptyLabel}
        </span>
        {selected?.strength !== undefined && (
          <span className="ml-auto">
            <StrengthBar value={selected.strength} />
          </span>
        )}
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className={`text-text-secondary ml-auto h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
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
      </button>

      {open && (
        <>
          {/* Catches clicks outside the panel so it closes. */}
          <button
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-20 cursor-default"
          />
          <div className="bg-panel/95 animate-rise absolute z-30 mt-2 w-full rounded-2xl p-2 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              className="focus:ring-primary/70 mb-1 min-h-11 w-full rounded-xl bg-white/5 px-3 text-sm outline-none focus:ring-2 focus:ring-inset"
            />

            <div className="scroll-soft max-h-64 overflow-y-auto">
              {row({ id: "", name: emptyLabel })}
              {shown.map(row)}
              {shown.length === 0 && (
                <p className="text-text-secondary px-3 py-3 text-sm">
                  Nothing found.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
