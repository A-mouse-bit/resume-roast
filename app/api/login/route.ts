import { NextResponse } from "next/server";
import { AUTH_COOKIE, NEW_USER_COOKIE, userFromSupabase } from "@/lib/auth/app-user";
import { createAuthClient } from "@/lib/db/supabase";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const { data, error } = await createAuthClient().auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const user = userFromSupabase(data.user);
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const response = NextResponse.json({ token: data.session.access_token, user });
    response.cookies.set(AUTH_COOKIE, data.session.access_token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: data.session.expires_in ?? 60 * 60,
    });
    response.cookies.set(NEW_USER_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Could not sign in." }, { status: 500 });
  }
}
