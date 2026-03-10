import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { setAuthCookie, hashToken } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();

    const { token } = await req.json();

    if (!token || token.length !== 6) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Please provide a valid 6-digit code" },
        { status: 400 }
      );
    }

    const hashedToken = crypto
      .createHash("shake256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      verificationToken: hashedToken,
      verificationTokenExpires: { $gt: Date.now() },
      emailStatus: "pending",
    });

    if (!user) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Invalid or expired verification token" },
        { status: 400 }
      );
    }

    user.emailStatus = "confirmed";
    user.verificationToken = "";
    user.verificationTokenExpires = -1;

    // Generate JWT and session
    const jwtToken = user.generateJwtFromUser();
    const hashedJwt = hashToken(jwtToken);

    await user.addSession({
      token: hashedJwt,
      ipAddress: req.headers.get("x-forwarded-for") || "unknown",
    });

    user.validTokens = user.validTokens || [];
    user.validTokens.push(hashedJwt);
    await user.save();

    const cookie = setAuthCookie(jwtToken);
    const response = NextResponse.json({
      status: "success",
      message: "Email verified successfully. Welcome to Novel Nooks!",
      user: {
        _id: user._id,
        firstname: user.firstname,
        lastname: user.lastname,
        username: user.username,
        email: user.email,
        photo: user.photo,
        role: user.role,
        vouchers: user.vouchers,
        coins: user.coins,
      },
    });

    response.cookies.set(cookie.name, cookie.value, cookie.options as Parameters<typeof response.cookies.set>[2]);
    return response;
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
