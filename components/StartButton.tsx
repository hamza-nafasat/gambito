type Props = { label: string; onClick: () => void; disabled?: boolean };

export default function StartButton({ label, onClick, disabled }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="bg-primary hover:bg-primary-hover hover:shadow-primary/25 focus-visible:ring-primary/70 min-h-12 w-full rounded-full px-5 text-sm font-semibold text-black shadow-lg transition duration-150 ease-out hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 active:scale-[0.985] focus-visible:ring-2 focus-visible:outline-none disabled:translate-y-0 disabled:opacity-40 disabled:shadow-lg"
    >
      {label}
    </button>
  );
}
