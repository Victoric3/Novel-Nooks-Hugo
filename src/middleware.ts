import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const protectedRoutes = ["/library", "/profile", "/shop"];
const writerRoutes = ["/dashboard", "/books", "/earnings"];
const adminRoutes = ["/admin"];
const authRoutes = ["/login", "/register", "/verify-email", "/forgot-password", "/reset-password"];

async function getRoleFromToken(token: string): Promise<string | null> {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET_KEY);
    const { payload } = await jwtVerify(token, secret);
    return (payload as { role?: string }).role || "user";
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const { pathname } = req.nextUrl;

  // Redirect authenticated users away from auth pages
  if (authRoutes.some((route) => pathname.startsWith(route)) && token) {
    return NextResponse.redirect(new URL("/browse", req.url));
  }

  // Check if route requires auth
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));
  const isWriter = writerRoutes.some((route) => pathname.startsWith(route));
  const isAdmin = adminRoutes.some((route) => pathname.startsWith(route));

  if ((isProtected || isWriter || isAdmin) && !token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role-based access control for admin routes
  if (isAdmin && token) {
    const role = await getRoleFromToken(token);
    if (role !== "admin") {
      return NextResponse.redirect(new URL("/browse", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/library/:path*",
    "/profile/:path*",
    "/shop/:path*",
    "/dashboard/:path*",
    "/books/:path*",
    "/earnings/:path*",
    "/admin/:path*",
    "/login",
    "/register",
    "/verify-email",
    "/forgot-password",
    "/reset-password",
  ],
};
