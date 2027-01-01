import Link from "next/link";
import { buttonMotion } from "@/components/layout/Button";
import type { HomeUser } from "@/lib/auth/app-user";

type HomeHeroProps = {
  user: HomeUser | null;
};

export default function HomeHero({ user }: HomeHeroProps) {
  return (
    <section className="bg-stone-900 px-6 py-20 text-white">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">AI resume roast</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight md:text-5xl">
          An AI powered resume roast that shows what to keep and what to fix.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-stone-300">
          Upload a PDF, get a score out of 100, and read a short comment plus the strengths and weak points on your resume.
        </p>
        {user ? (
          <p className="mt-8 text-2xl font-semibold text-white">
            {user.isNew ? `Welcome, ${user.name}` : `Welcome back, ${user.name}`}
          </p>
        ) : (
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className={`${buttonMotion} rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-stone-900`}
              href="/signup"
            >
              Sign up
            </Link>
            <Link
              className={`${buttonMotion} rounded-lg border border-stone-500 px-5 py-3 text-sm font-semibold text-white`}
              href="/login"
            >
              Log in
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
