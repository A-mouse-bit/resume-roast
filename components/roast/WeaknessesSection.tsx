import FeedbackCard from "@/components/roast/FeedbackCard";
import type { RoastData } from "@/types/roast";

type WeaknessesSectionProps = {
  roastData: RoastData | null;
};

export default function WeaknessesSection({ roastData }: WeaknessesSectionProps) {
  if (!roastData) {
    return null;
  }

  return (
    <section className="flex flex-col items-center">
      <h2 className="text-xl font-semibold text-stone-900">Weaknesses</h2>
      <div className="mt-4 flex w-full flex-col items-center gap-4">
        {roastData.weaknesses.map((weakness, index) => (
          <FeedbackCard key={`weakness-${index}`} label="Weakness" text={weakness} tone="weakness" />
        ))}
      </div>
    </section>
  );
}
