import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPrefixes = [
  "/dashboard", "/progress", "/favorites", "/billing",
  "/settings", "/schedule", "/browse", "/workout", "/program",
  "/trainer-dashboard", "/upload", "/manage-workouts",
  "/manage-programs", "/create-program", "/trainer-settings",
];

const trainerPrefixes = [
  "/trainer-dashboard", "/upload", "/manage-workouts",
  "/manage-programs", "/create-program", "/trainer-settings",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = protectedPrefixes.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (!isProtected) return NextResponse.next();

  // Check for Auth.js v5 session cookie
  const sessionToken =
    request.cookies.get("authjs.session-token")?.value ||
    request.cookies.get("__Secure-authjs.session-token")?.value;

  if (!sessionToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
