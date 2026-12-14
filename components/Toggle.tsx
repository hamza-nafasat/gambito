type Props = { label: string; on: boolean; onChange: (on: boolean) => void };

export default function Toggle({ label, on, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="focus-visible:ring-primary/70 flex min-h-11 items-center justify-between gap-3 rounded-xl text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
    >
      {label}
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
          on ? "bg-primary" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-200 ${
            on ? "translate-x-5" : ""
          }`}
        />
      </span>
    </button>
  );
}
