import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { loginSchema } from "@/lib/validations";
import { setAuthCookie, hashToken } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Invalid credentials" },
        { status: 400 }
      );
    }

    if (user.emailStatus !== "confirmed") {
      // Resend verification code
      try {
        const verificationToken = user.createToken();
        await user.save();
        await sendVerificationEmail(email, verificationToken);
      } catch (emailErr) {
        console.error("[Login] Failed to resend verification:", (emailErr as Error).message);
      }

      return NextResponse.json(
        {
          status: "verification_required",
          errorMessage: "Please verify your email before logging in",
          requiresVerification: true,
          email,
        },
        { status: 403 }
      );
    }

    // Generate token
    const token = user.generateJwtFromUser();
    const hashedToken = hashToken(token);

    // Add session
    await user.addSession({
      token: hashedToken,
      ipAddress: req.headers.get("x-forwarded-for") || "unknown",
    });

    user.validTokens = user.validTokens || [];
    user.validTokens.push(hashedToken);
    await user.save();

    // Set cookie
    const cookie = setAuthCookie(token);
    const response = NextResponse.json({
      status: "success",
      message: "Login successful",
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
    console.error("Login error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
