export type Mode = "play" | "learn" | "beat";

const MODES: { id: Mode; label: string }[] = [
  { id: "play", label: "Play" },
  { id: "learn", label: "Learn" },
  { id: "beat", label: "Beat" },
];

type Props = {
  mode: Mode;
  onChange: (mode: Mode) => void;
};

export default function ModeSwitch({ mode, onChange }: Props) {
  return (
    <div className="flex gap-1 rounded-xl bg-white/5 p-1">
      {MODES.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={`flex-1 rounded-lg px-3 py-2 text-sm transition ${
            mode === item.id
              ? "bg-primary font-medium text-black"
              : "hover:bg-white/10"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
