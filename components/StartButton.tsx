type Props = { label: string; onClick: () => void; disabled?: boolean };

export default function StartButton({ label, onClick, disabled }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="bg-primary hover:bg-primary-hover focus-visible:ring-primary/70 min-h-12 w-full rounded-full px-5 text-sm font-semibold text-black shadow-lg transition duration-150 active:scale-[0.99] focus-visible:ring-2 focus-visible:outline-none disabled:opacity-40"
    >
      {label}
    </button>
  );
}
