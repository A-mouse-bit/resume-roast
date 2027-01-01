import Button from "@/components/layout/Button";
import type { RoastData, SavedRoast } from "@/types/roast";

type RoastHistoryProps = {
  roasts: SavedRoast[];
  onSelect: (feedback: RoastData) => void;
};

export default function RoastHistory({ roasts, onSelect }: RoastHistoryProps) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-stone-900">Past roasts</h2>
      {roasts.length === 0 ? <p className="mt-3 text-sm text-stone-600">No roasts yet.</p> : null}
      <div className="mt-3 space-y-3">
        {roasts.map((roast) => (
          <article className="rounded-xl border border-stone-200 p-4" key={roast.id}>
            <Button
              className="text-left text-sm font-semibold text-stone-900"
              onClick={() => onSelect(roast.feedback)}
            >
              {new Date(roast.createdAt).toLocaleString()} — {roast.feedback.score}
            </Button>
            <p className="mt-1 text-sm leading-6 text-stone-600">{roast.feedback.comments}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
