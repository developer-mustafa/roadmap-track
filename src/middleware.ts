import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = Boolean(req.auth);
  const isLoginOrRegister =
    nextUrl.pathname.startsWith("/login") ||
    nextUrl.pathname.startsWith("/register");
  const isPublicPasswordRoute =
    nextUrl.pathname.startsWith("/forgot-password") ||
    nextUrl.pathname.startsWith("/reset-password");
  const isPublicApiRoute =
    nextUrl.pathname.startsWith("/api/auth") ||
    nextUrl.pathname === "/api/health";

  if (isPublicApiRoute || isPublicPasswordRoute) return NextResponse.next();

  // Only redirect authenticated users away from /login or /register when no error/reset notice is present
  if (
    isLoginOrRegister &&
    isLoggedIn &&
    !nextUrl.searchParams.has("error") &&
    !nextUrl.searchParams.has("reset")
  ) {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  if (!isLoggedIn && !isLoginOrRegister) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
