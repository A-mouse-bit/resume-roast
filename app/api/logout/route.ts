import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE, NEW_USER_COOKIE } from "@/lib/auth/app-user";
import { signOut } from "@/lib/auth/next-auth";
import { createAuthClient } from "@/lib/db/supabase";

export const runtime = "nodejs";

function clearCookie(response: NextResponse, name: string) {
  response.cookies.set(name, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function POST() {
  const token = cookies().get(AUTH_COOKIE)?.value;

  if (token) {
    try {
      await createAuthClient().auth.admin.signOut(token, "local");
    } catch {
      // The app session still ends when the cookie is cleared.
    }
  }

  try {
    await signOut({ redirect: false });
  } catch {
    // Google sign-out still continues so the home page can refresh.
  }

  const response = NextResponse.json({ success: true });
  clearCookie(response, AUTH_COOKIE);
  clearCookie(response, NEW_USER_COOKIE);
  clearCookie(response, "authjs.session-token");
  clearCookie(response, "authjs.callback-url");
  clearCookie(response, "authjs.csrf-token");
  clearCookie(response, "__Secure-authjs.session-token");
  clearCookie(response, "__Secure-authjs.callback-url");
  clearCookie(response, "__Host-authjs.csrf-token");
  return response;
}
