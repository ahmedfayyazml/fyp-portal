import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const { nextUrl } = req;
  const token = await getToken({ req, secret: process.env.AUTH_SECRET });
  const isLoggedIn = !!token;
  const role = token?.role;

  const isApiRoute = nextUrl.pathname.startsWith("/api");
  const isAuthRoute = nextUrl.pathname.startsWith("/login");
  const isPublicRoute = nextUrl.pathname === "/";

  if (isApiRoute) {
    return NextResponse.next();
  }

  if (isAuthRoute || isPublicRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL(`/${role}/dashboard`, nextUrl));
    }
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  if (nextUrl.pathname.startsWith("/student") && role !== "student") {
    return NextResponse.redirect(new URL("/supervisor/dashboard", nextUrl));
  }

  if (nextUrl.pathname.startsWith("/supervisor") && role !== "supervisor") {
    return NextResponse.redirect(new URL("/student/dashboard", nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
