type FeedbackCardProps = {
  label: string;
  text: string;
  tone: "strength" | "weakness" | "comment" | "recommendation";
};

const toneClass = {
  strength: "border-emerald-200 bg-emerald-50",
  weakness: "border-amber-200 bg-amber-50",
  comment: "border-stone-200 bg-white",
  recommendation: "border-sky-200 bg-sky-50",
};

export default function FeedbackCard({ label, text, tone }: FeedbackCardProps) {
  return (
    <article className={`w-full max-w-xl rounded-2xl border p-5 text-center shadow-sm ${toneClass[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">{label}</p>
      <p className="mt-2 text-sm leading-6 text-stone-800">{text}</p>
    </article>
  );
}
