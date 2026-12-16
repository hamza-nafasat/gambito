import type { Feedback } from "@/lib/lesson";

type Props = { you: Feedback | null; coach: string };

const TONE = {
  good: "text-primary",
  bad: "text-mistake",
  note: "text-white",
};

// What the lesson has to say about the last move, yours and the coach's.
export default function CoachCard({ you, coach }: Props) {
  if (!you && !coach) return null;

  return (
    <div className="animate-rise flex flex-col gap-1.5 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 ring-inset">
      {you && <p className={`text-sm ${TONE[you.tone]}`}>{you.text}</p>}
      {coach && (
        <p className="text-text-secondary text-xs">
          <span className="font-semibold">Coach:</span> {coach}
        </p>
      )}
    </div>
  );
}
