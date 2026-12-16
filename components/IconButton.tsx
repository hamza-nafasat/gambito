type Props = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
};

export default function IconButton({
  label,
  onClick,
  disabled,
  children,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="focus-visible:ring-primary/70 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/5 ring-1 ring-white/10 ring-inset transition hover:-translate-y-px hover:bg-white/10 active:translate-y-0 active:scale-[0.97] focus-visible:ring-2 focus-visible:outline-none disabled:opacity-30 disabled:hover:bg-white/5"
    >
      {children}
    </button>
  );
}
