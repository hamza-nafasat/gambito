const GOOD = ["Trap set!", "You escaped!", "Line complete!"];
const BAD = ["You fell into the trap.", "Not the book move, try again"];

function tone(message: string) {
  if (GOOD.includes(message)) return "bg-primary/15 text-primary";
  if (BAD.includes(message)) return "bg-white/10 text-white";
  if (message === "Out of book") return "text-text-secondary bg-white/5";
  return "bg-white/5 text-white";
}

export default function Toast({ message }: { message: string }) {
  if (!message) return null;

  return (
    <p
      role="status"
      className={`animate-rise rounded-2xl px-4 py-3 text-center text-sm font-medium ring-1 ring-white/10 ring-inset ${tone(message)}`}
    >
      {message}
    </p>
  );
}
