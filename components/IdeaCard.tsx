import type { Idea } from "@/lib/ideas";

// The point of the opening and the plan that comes with it, so a line is
// something to understand rather than a sequence to copy.
export default function IdeaCard({ idea }: { idea: Idea }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 ring-inset">
      <p className="text-sm leading-relaxed">{idea.idea}</p>
      <p className="text-text-secondary text-xs leading-relaxed">{idea.plan}</p>
    </div>
  );
}
