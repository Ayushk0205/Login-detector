import { NextResponse } from "next/server";
import { verifyAuthSession } from "./middleware/authMiddleware";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;

  // 1. Root Path Redirect to Dashboard or Login
  if (pathname === "/") {
    if (token) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    } else {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // List of secured dashboard paths
  const securedPaths = [
    "/dashboard",
    "/suspicious-activity",
    "/login-history",
    "/devices",
    "/security-settings",
    "/analytics",
    "/alerts",
    "/admin",
    "/sessions",
    "/risk-analysis"
  ];

  const isSecuredPath = securedPaths.some(p => pathname.startsWith(p));

  // 2. Secure Route Verification
  if (isSecuredPath) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // 3. Redirect authenticated users away from Login and Signup
  if (pathname === "/login" || pathname === "/signup") {
    if (token) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/suspicious-activity/:path*",
    "/login-history/:path*",
    "/devices/:path*",
    "/security-settings/:path*",
    "/analytics/:path*",
    "/alerts/:path*",
    "/admin/:path*",
    "/sessions/:path*",
    "/risk-analysis/:path*",
    "/login",
    "/signup"
  ],
};
