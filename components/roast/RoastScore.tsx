import FeedbackCard from "@/components/roast/FeedbackCard";
import ScoreCircle from "@/components/roast/ScoreCircle";
import type { RoastData } from "@/types/roast";

type RoastScoreProps = {
  roastData: RoastData | null;
};

export default function RoastScore({ roastData }: RoastScoreProps) {
  if (!roastData) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col items-start gap-4">
        <ScoreCircle score={roastData.score} />
        <FeedbackCard label="Comment" text={roastData.comments} tone="comment" />
      </div>
    </section>
  );
}
