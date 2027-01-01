import { cookies } from "next/headers";
import { auth } from "@/lib/auth/next-auth";
import { createAuthClient } from "@/lib/db/supabase";

export const AUTH_COOKIE = "sb_access_token";
export const NEW_USER_COOKIE = "rr_just_signed_up";

export type AppUser = {
  id: string;
  email: string;
  name: string;
};

export function userFromSupabase(user: {
  id: string;
  email?: string | null;
  user_metadata?: { name?: string | null };
}): AppUser | null {
  const email = user.email?.trim();
  if (!email) {
    return null;
  }

  const name = user.user_metadata?.name?.trim() || email;
  return { id: user.id, email, name };
}

export async function getAppUser(): Promise<AppUser | null> {
  const token = cookies().get(AUTH_COOKIE)?.value;
  if (!token) {
    return null;
  }

  const { data, error } = await createAuthClient().auth.getUser(token);
  if (error || !data.user) {
    return null;
  }

  return userFromSupabase(data.user);
}

export type HomeUser = {
  name: string;
  isNew: boolean;
};

export async function getHomeUser(): Promise<HomeUser | null> {
  const appUser = await getAppUser();
  if (appUser) {
    return {
      name: appUser.name,
      isNew: cookies().get(NEW_USER_COOKIE)?.value === "1",
    };
  }

  const session = await auth();
  if (!session) {
    return null;
  }

  const name = session.user?.name?.trim() || session.user?.email?.trim() || "there";
  return { name, isNew: false };
}
