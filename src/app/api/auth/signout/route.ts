import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser, hashToken, getTokenFromRequest, clearAuthCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Not authenticated" },
        { status: 401 }
      );
    }

    const token = await getTokenFromRequest(req);
    if (token) {
      const hashedToken = hashToken(token);
      user.sessions = user.sessions.filter(
        (s: { token: string }) => s.token !== hashedToken
      );
      user.validTokens = user.validTokens.filter(
        (t: string) => t !== hashedToken
      );
      await user.save();
    }

    const cookie = clearAuthCookie();
    const response = NextResponse.json({
      status: "success",
      message: "Successfully signed out",
    });

    response.cookies.set(cookie.name, cookie.value, cookie.options as Parameters<typeof response.cookies.set>[2]);
    return response;
  } catch (error) {
    console.error("Sign out error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
