import FeedbackCard from "@/components/roast/FeedbackCard";
import ScoreCircle from "@/components/roast/ScoreCircle";

export default function HomeDemo() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <h2 className="text-2xl font-semibold text-stone-900">How a roast works</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
        Sign in, drop in a PDF, and the page shows the score, the overall comment, and one card for each strength and weakness.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-sm font-semibold text-amber-700">1. Upload</p>
          <p className="mt-2 text-sm leading-6 text-stone-600">Drop a PDF resume into the upload area.</p>
        </article>
        <article className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-sm font-semibold text-amber-700">2. Wait</p>
          <p className="mt-2 text-sm leading-6 text-stone-600">The page shows a loading state while the resume is read and reviewed.</p>
        </article>
        <article className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-sm font-semibold text-amber-700">3. Read the result</p>
          <p className="mt-2 text-sm leading-6 text-stone-600">The score, comment, strengths, and weaknesses appear in separate cards.</p>
        </article>
      </div>
      <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <ScoreCircle score={72} />
          <p className="text-sm leading-6 text-stone-700">
            Demo comment: the resume is clear, and the next improvement is to add measurable results.
          </p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <FeedbackCard label="Strength" text="Relevant experience is easy to scan." tone="strength" />
          <FeedbackCard label="Weakness" text="Achievements are not backed by numbers." tone="weakness" />
        </div>
      </div>
    </section>
  );
}
