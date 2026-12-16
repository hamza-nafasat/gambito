"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import StrengthBar from "./StrengthBar";

export type PickerItem = {
  id: string;
  name: string;
  tag?: string;
  done?: boolean;
  core?: boolean;
  moves?: string;
  strength?: number;
};

type Props = {
  label: string;
  value: string;
  items: PickerItem[];
  emptyLabel: string;
  onChange: (id: string) => void;
  sorts?: { value: string; label: string }[];
  sort?: string;
  onSort?: (value: string) => void;
};

const MAX_SHOWN = 60;

export default function Picker({
  label,
  value,
  items,
  emptyLabel,
  onChange,
  sorts,
  sort,
  onSort,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);

  // The panel sits inside a blurred card, which traps a fixed overlay, so the
  // outside click is caught on the document instead.
  useEffect(() => {
    if (!open) return;
    function close(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const selected = items.find((item) => item.id === value);

  const shown = useMemo(() => {
    // "1.e4 c5" and "e4 c5" should both find the Sicilian.
    const text = query.replace(/\d+\./g, " ").trim().replace(/\s+/g, " ").toLowerCase();
    if (!text) return items.slice(0, MAX_SHOWN);
    return items
      .filter(
        (item) =>
          item.name.toLowerCase().includes(text) ||
          item.tag?.toLowerCase().includes(text) ||
          item.moves?.toLowerCase().includes(text),
      )
      .slice(0, MAX_SHOWN);
  }, [items, query]);

  // Only when the list itself was cut short, not when a search narrowed it.
  const cut = shown.length === MAX_SHOWN && items.length > MAX_SHOWN;

  function pick(id: string) {
    onChange(id);
    setOpen(false);
    setQuery("");
  }

  function row(item: PickerItem) {
    const { id, name, tag, done, core, strength } = item;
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
        {!done && core && (
          <span className="text-primary shrink-0 text-[10px]" title="Main line">
            ●
          </span>
        )}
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
    <div ref={root} className="relative">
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
        <div className="bg-panel/95 animate-rise absolute z-30 mt-2 w-full rounded-2xl p-2 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            className="focus:ring-primary/70 mb-1 min-h-11 w-full rounded-xl bg-white/5 px-3 text-sm outline-none focus:ring-2 focus:ring-inset"
          />

          {sorts && (
            <div className="mb-1 flex rounded-full bg-white/5 p-1 ring-1 ring-white/10 ring-inset">
              {sorts.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSort?.(option.value)}
                  className={`focus-visible:ring-primary/70 min-h-11 flex-1 rounded-full text-[11px] tracking-wide transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none ${
                    option.value === sort
                      ? "bg-primary font-semibold text-black"
                      : "text-text-secondary hover:text-white"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}

          <div className="scroll-soft max-h-64 overflow-y-auto">
            {row({ id: "", name: emptyLabel })}
            {shown.map(row)}
            {shown.length === 0 && (
              <p className="text-text-secondary px-3 py-3 text-sm">
                Nothing found.
              </p>
            )}
            {cut && (
              <p className="text-text-secondary px-3 py-2 text-xs">
                Showing {shown.length} of {items.length}. Keep typing to narrow.
                it down.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
