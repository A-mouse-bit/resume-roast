import { buttonMotion } from "@/components/layout/Button";

export default function RoastHero() {
  return (
    <section className="rounded-3xl bg-stone-900 px-6 py-12 text-white">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Resume roast</p>
      <h1 className="mt-3 text-4xl font-semibold">Start your roast now!</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-300">
        Drop in a PDF resume and get a score, a short comment, and the strengths and weaknesses worth acting on.
      </p>
      <a
        className={`${buttonMotion} mt-6 inline-flex rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-900`}
        href="#upload"
      >
        Upload a resume
      </a>
    </section>
  );
}
