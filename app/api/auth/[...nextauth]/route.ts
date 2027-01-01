import { NextRequest, NextResponse } from "next/server";
import { handlers } from "@/lib/auth/next-auth";

function toSignIn(request: NextRequest) {
  const signInUrl = new URL("/api/auth/signin", request.url);
  const callbackUrl = new URL(request.url).searchParams.get("callbackUrl");
  if (callbackUrl) {
    signInUrl.searchParams.set("callbackUrl", callbackUrl);
  }
  return NextResponse.redirect(signInUrl);
}

export function GET(request: NextRequest) {
  if (new URL(request.url).pathname === "/api/auth/error") {
    return toSignIn(request);
  }
  return handlers.GET(request);
}

export function POST(request: NextRequest) {
  return handlers.POST(request);
}
