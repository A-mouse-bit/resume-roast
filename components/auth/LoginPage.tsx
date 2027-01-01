"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Button, { buttonMotion } from "@/components/layout/Button";

type LoginPageProps = {
  mode?: "login" | "signup";
};

type AuthResponse = {
  error?: string;
  token?: string;
  user?: {
    id: string;
    email: string;
    name: string;
  };
};

export default function LoginPage({ mode = "login" }: LoginPageProps) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password || (isSignup && !name.trim())) {
      setError(isSignup ? "Enter your name, email, and password." : "Enter your email and password.");
      return;
    }

    setPending(true);
    const response = await fetch(isSignup ? "/api/signup" : "/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        password,
      }),
    });
    const result = (await response.json()) as AuthResponse;
    setPending(false);

    if (!response.ok || !result.token || !result.user) {
      setError(result.error ?? (isSignup ? "Could not create your account." : "Invalid credentials"));
      return;
    }

    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result.user));
    router.push("/roast");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Resume Roaster</p>
        <h1 className="mt-3 text-3xl font-semibold text-stone-900">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {isSignup
            ? "Sign up to roast a resume and keep your past results."
            : "Sign in to roast a resume and see your saved history."}
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          {isSignup ? (
            <label className="block text-sm font-medium text-stone-700">
              Name
              <input
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus:border-amber-700"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
          ) : null}

          <label className="block text-sm font-medium text-stone-700">
            Email
            <input
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus:border-amber-700"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label className="block text-sm font-medium text-stone-700">
            Password
            <input
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 outline-none focus:border-amber-700"
              name="password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          <Button
            className="w-full rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white disabled:bg-stone-400"
            type="submit"
            disabled={pending}
          >
            {pending ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
          </Button>
        </form>

        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        {!isSignup ? (
          <a
            className={`${buttonMotion} mt-4 block rounded-lg border border-stone-300 px-4 py-2.5 text-center text-sm font-semibold text-stone-800`}
            href="/api/auth/signin?callbackUrl=/roast"
          >
            Continue with Google
          </a>
        ) : null}

        <p className="mt-6 text-sm text-stone-600">
          {isSignup ? "Already have an account? " : "New here? "}
          <Link className="font-semibold text-amber-800 underline" href={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Sign in" : "Sign up"}
          </Link>
        </p>
      </section>
    </main>
  );
}
