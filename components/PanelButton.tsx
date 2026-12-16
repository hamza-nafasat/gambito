type Props = {
  label: string;
  onClick: () => void;
};

// The plain text buttons under the panel, next to the green Start and Hint.
export default function PanelButton({ label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="focus-visible:ring-primary/70 min-h-11 flex-1 rounded-full bg-white/5 px-5 text-sm font-semibold ring-1 ring-white/10 ring-inset transition duration-150 ease-out hover:-translate-y-px hover:bg-white/10 active:translate-y-0 active:scale-[0.985] focus-visible:ring-2 focus-visible:outline-none"
    >
      {label}
    </button>
  );
}
