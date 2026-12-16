"use client";

export type Mode = "play" | "learn" | "beat" | "tactics";

type Props = {
  label?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

// iOS-style segmented control: the highlight slides to the active segment.
export default function Segmented({ label, value, options, onChange }: Props) {
  const index = options.findIndex((option) => option.value === value);

  return (
    <div>
      {label && (
        <span className="text-text-secondary mb-2 block text-[11px] font-medium tracking-[0.08em] uppercase">
          {label}
        </span>
      )}

      <div className="relative flex rounded-full bg-white/5 p-1 ring-1 ring-white/10 ring-inset">
        <span
          aria-hidden
          className="bg-primary absolute inset-y-1 left-1 rounded-full shadow-sm transition-transform duration-200 ease-out"
          style={{
            width: `calc((100% - 0.5rem) / ${options.length})`,
            transform: `translateX(${index * 100}%)`,
            opacity: index < 0 ? 0 : 1,
          }}
        />

        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`focus-visible:ring-primary/70 relative z-10 min-h-11 min-w-0 flex-1 truncate rounded-full px-3 text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none ${
              option.value === value
                ? "font-semibold text-black"
                : "text-text-secondary hover:text-white"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
