import { NextResponse } from "next/server";
import { AUTH_COOKIE, NEW_USER_COOKIE, userFromSupabase } from "@/lib/auth/app-user";
import { createAuthClient } from "@/lib/db/supabase";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { name?: string; email?: string; password?: string };
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Enter your name, email, and password." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const { data, error } = await createAuthClient().auth.signUp({
      email,
      password,
      options: { data: { name } },
    });

    if (error) {
      const duplicate = /already|registered|exists/i.test(error.message);
      return NextResponse.json(
        { error: duplicate ? "An account with this email already exists." : error.message },
        { status: 400 },
      );
    }

    if (!data.session || !data.user) {
      return NextResponse.json(
        { error: "Check your email to confirm your account, then sign in." },
        { status: 400 },
      );
    }

    const user = userFromSupabase(data.user);
    if (!user) {
      return NextResponse.json({ error: "Could not create your account." }, { status: 500 });
    }

    const response = NextResponse.json({ token: data.session.access_token, user });
    const maxAge = data.session.expires_in ?? 60 * 60;
    response.cookies.set(AUTH_COOKIE, data.session.access_token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge,
    });
    response.cookies.set(NEW_USER_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Could not create your account." }, { status: 500 });
  }
}
