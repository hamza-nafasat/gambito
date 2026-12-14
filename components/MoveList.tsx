import { toMovePairs } from "@/lib/helpers";

export default function MoveList({ history }: { history: string[] }) {
  const pairs = toMovePairs(history);

  return (
    <div>
      <span className="text-text-secondary mb-2 block text-xs tracking-wide uppercase">
        Moves
      </span>
      <div className="h-40 overflow-y-auto rounded-xl bg-white/5 p-3 text-sm">
        {pairs.length === 0 ? (
          <p className="text-text-secondary">No moves yet.</p>
        ) : (
          <ol>
            {pairs.map((pair, index) => (
              <li key={index} className="flex gap-3 py-0.5">
                <span className="text-text-secondary w-6 shrink-0">
                  {index + 1}.
                </span>
                <span className="w-16">{pair[0]}</span>
                <span className="w-16">{pair[1] ?? ""}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
