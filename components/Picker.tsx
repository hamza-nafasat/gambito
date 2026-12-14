"use client";

import { useMemo, useState } from "react";

export type PickerItem = {
  id: string;
  name: string;
  group: string;
  tag?: string;
};

type Props = {
  label: string;
  value: string;
  items: PickerItem[];
  emptyLabel: string;
  onChange: (id: string) => void;
};

const MAX_MATCHES = 60;

const row =
  "w-full rounded-lg px-3 py-2 text-left text-sm transition hover:bg-white/10";

export default function Picker({
  label,
  value,
  items,
  emptyLabel,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<string | null>(null);

  const selected = items.find((item) => item.id === value);

  const matches = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return [];
    return items
      .filter(
        (item) =>
          item.name.toLowerCase().includes(text) ||
          item.tag?.toLowerCase().includes(text),
      )
      .slice(0, MAX_MATCHES);
  }, [items, query]);

  const families = useMemo(
    () => [...new Set(items.map((item) => item.group))].sort(),
    [items],
  );

  function pick(id: string) {
    onChange(id);
    setOpen(false);
    setQuery("");
    setFamily(null);
  }

  return (
    <div className="relative">
      <span className="text-text-secondary mb-2 block text-xs tracking-wide uppercase">
        {label}
      </span>

      <button
        onClick={() => setOpen(!open)}
        className="focus:ring-primary/60 w-full truncate rounded-xl bg-white/5 px-4 py-3 text-left text-sm transition hover:bg-white/10 focus:ring-2 focus:outline-none"
      >
        {selected ? selected.name : emptyLabel}
      </button>

      {open && (
        <>
          {/* Catches clicks outside the panel so it closes. */}
          <button
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="bg-panel absolute z-20 mt-2 w-full rounded-xl p-3 shadow-2xl ring-1 ring-white/10">
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or ECO"
              className="focus:ring-primary/60 mb-2 w-full rounded-lg bg-white/5 px-3 py-2 text-sm outline-none focus:ring-2"
            />

            <div className="max-h-72 overflow-y-auto">
              <button onClick={() => pick("")} className={row}>
                {emptyLabel}
              </button>

              {query
                ? matches.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => pick(item.id)}
                      className={row}
                    >
                      {item.name}
                      {item.tag && (
                        <span className="text-text-secondary ml-2 text-xs">
                          {item.tag}
                        </span>
                      )}
                    </button>
                  ))
                : families.map((name) => (
                    <div key={name}>
                      <button
                        onClick={() => setFamily(family === name ? null : name)}
                        className={`${row} font-medium`}
                      >
                        {name}
                      </button>
                      {family === name &&
                        items
                          .filter((item) => item.group === name)
                          .map((item) => (
                            <button
                              key={item.id}
                              onClick={() => pick(item.id)}
                              className={`${row} text-text-secondary pl-6`}
                            >
                              {item.name}
                            </button>
                          ))}
                    </div>
                  ))}

              {query && matches.length === 0 && (
                <p className="text-text-secondary px-3 py-2 text-sm">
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
