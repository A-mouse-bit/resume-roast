import FeedbackCard from "@/components/roast/FeedbackCard";
import type { RoastData } from "@/types/roast";

type StrengthsSectionProps = {
  roastData: RoastData | null;
};

export default function StrengthsSection({ roastData }: StrengthsSectionProps) {
  if (!roastData) {
    return null;
  }

  return (
    <section className="flex flex-col items-center">
      <h2 className="text-xl font-semibold text-stone-900">Strengths</h2>
      <div className="mt-4 flex w-full flex-col items-center gap-4">
        {roastData.strengths.map((strength, index) => (
          <FeedbackCard key={`strength-${index}`} label="Strength" text={strength} tone="strength" />
        ))}
      </div>
    </section>
  );
}
