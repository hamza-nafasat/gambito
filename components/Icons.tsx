function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      {children}
    </svg>
  );
}

export const BackIcon = () => (
  <Icon>
    <path d="M12.5 4.5 7 10l5.5 5.5" />
  </Icon>
);

export const ForwardIcon = () => (
  <Icon>
    <path d="M7.5 4.5 13 10l-5.5 5.5" />
  </Icon>
);

export const UndoIcon = () => (
  <Icon>
    <path d="M6 7.5h6a4 4 0 0 1 0 8H7.5" />
    <path d="M8.5 5 6 7.5 8.5 10" />
  </Icon>
);

export const NewGameIcon = () => (
  <Icon>
    <path d="M16 10a6 6 0 1 1-1.9-4.4" />
    <path d="M16.5 3.5V7H13" />
  </Icon>
);

export const FlipIcon = () => (
  <Icon>
    <path d="M10 3v14" />
    <path d="M6.5 6.5 10 3l3.5 3.5" />
    <path d="M13.5 13.5 10 17l-3.5-3.5" />
  </Icon>
);

export const HintIcon = () => (
  <Icon>
    <path d="M10 2.5a4.5 4.5 0 0 0-2.5 8.25V13h5v-2.25A4.5 4.5 0 0 0 10 2.5Z" />
    <path d="M8.5 16h3" />
  </Icon>
);

export const MenuIcon = () => (
  <Icon>
    <path d="M3 6h14M3 10h14M3 14h14" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon>
    <path d="M5 5l10 10M15 5L5 15" />
  </Icon>
);

export const GearIcon = () => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-5 w-5"
  >
    {/* A drawn cog: eight teeth around a ring, hub in the middle. */}
    <path d="M12 2.6l1.6 2.1 2.6-.5.5 2.6 2.4 1.1-1 2.4 1 2.4-2.4 1.1-.5 2.6-2.6-.5L12 21.4l-1.6-2.1-2.6.5-.5-2.6-2.4-1.1 1-2.4-1-2.4 2.4-1.1.5-2.6 2.6.5z" />
    <circle cx="12" cy="12" r="3.1" />
  </svg>
);
