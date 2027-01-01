import { auth } from "@/lib/auth/next-auth";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getAppUser } from "@/lib/auth/app-user";

export default async function RoastLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const appUser = await getAppUser();

  if (!session && !appUser) {
    redirect("/login");
  }

  const name = appUser?.name ?? session?.user?.name;

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <p className="text-sm text-stone-600">Signed in as {name}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}
