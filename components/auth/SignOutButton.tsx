"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { buttonMotion } from "@/components/layout/Button";

export default function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    await fetch("/api/logout", { method: "POST" });
    try {
      await signOut({ redirect: false });
    } catch {
      // Email sessions do not use the Google cookie.
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
    router.refresh();
  }

  return (
    <button
      className={`${buttonMotion} hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-60`}
      type="button"
      onClick={handleSignOut}
      disabled={pending}
    >
      {pending ? "Signing out..." : "Sign out"}
    </button>
  );
}
