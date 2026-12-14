type Props = { label: string; onClick: () => void };

export default function StartButton({ label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-primary hover:bg-primary-hover focus-visible:ring-primary/70 min-h-12 w-full rounded-full px-5 text-sm font-semibold text-black shadow-lg transition duration-150 active:scale-[0.99] focus-visible:ring-2 focus-visible:outline-none"
    >
      {label}
    </button>
  );
}
