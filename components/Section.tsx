// Collapsible group of settings. Uses <details> so it needs no state.
export default function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details open className="group">
      <summary className="focus-visible:ring-primary/70 flex min-h-11 cursor-pointer list-none items-center rounded-xl text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none">
        {title}
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="text-text-secondary ml-auto h-4 w-4 transition-transform duration-200 group-open:rotate-180"
        >
          <path
            d="M5 8l5 5 5-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </summary>
      <div className="flex flex-col gap-4 pt-4">{children}</div>
    </details>
  );
}
