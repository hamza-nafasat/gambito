type Props = {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

export default function Select({ label, value, options, onChange }: Props) {
  return (
    <label className="block">
      <span className="text-text-secondary mb-2 block text-xs tracking-wide uppercase">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full cursor-pointer rounded-xl bg-white/5 px-4 py-3 text-sm text-white outline-none transition hover:bg-white/10 focus:ring-2 focus:ring-primary/60"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-panel">
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
