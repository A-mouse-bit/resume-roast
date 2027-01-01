import Link from "next/link";
import SignOutButton from "@/components/auth/SignOutButton";
import { getHomeUser } from "@/lib/auth/app-user";
import { buttonMotion } from "@/components/layout/Button";

export default async function Header() {
  const homeUser = await getHomeUser();
  const signedIn = Boolean(homeUser);

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link className="text-lg font-semibold tracking-tight text-stone-900" href="/">
          Resume Roaster
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-stone-700">
          <Link className={`${buttonMotion} hover:text-stone-900`} href="/">
            Home
          </Link>
          <Link className={`${buttonMotion} hover:text-stone-900`} href="/roast">
            Roast
          </Link>
          {signedIn ? (
            <>
              <Link
                className={`${buttonMotion} rounded-lg bg-stone-900 px-3 py-2 text-white`}
                href="/roast"
              >
                Start roast
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link className={`${buttonMotion} hover:text-stone-900`} href="/login">
                Sign in
              </Link>
              <Link
                className={`${buttonMotion} rounded-lg bg-stone-900 px-3 py-2 text-white`}
                href="/signup"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
