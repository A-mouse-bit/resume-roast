import FeedbackCard from "@/components/roast/FeedbackCard";
import type { RoastData } from "@/types/roast";

type RecommendationsSectionProps = {
  roastData: RoastData | null;
};

export default function RecommendationsSection({ roastData }: RecommendationsSectionProps) {
  const recommendations = roastData?.recommendations ?? [];
  if (!roastData || recommendations.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col items-center">
      <h2 className="text-xl font-semibold text-stone-900">Recommendations</h2>
      <div className="mt-4 flex w-full flex-col items-center gap-4">
        {recommendations.map((recommendation, index) => (
          <FeedbackCard
            key={`recommendation-${index}`}
            label="Recommendation"
            text={recommendation}
            tone="recommendation"
          />
        ))}
      </div>
    </section>
  );
}
