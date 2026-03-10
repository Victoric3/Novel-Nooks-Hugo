import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { resetPasswordSchema } from "@/lib/validations";

export async function PUT(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { token, password } = parsed.data;

    const hashedToken = crypto
      .createHash("shake256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      verificationToken: hashedToken,
      verificationTokenExpires: { $gt: Date.now() },
    }).select("+password +passwordHistory");

    if (!user) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Invalid token or session expired" },
        { status: 400 }
      );
    }

    if (await user.isPasswordPreviouslyUsed(password)) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Please use a password you haven't used before" },
        { status: 400 }
      );
    }

    // Update password and history
    user.passwordHistory = user.passwordHistory || [];
    user.passwordHistory.push(password);
    if (user.passwordHistory.length > 5) user.passwordHistory.shift();

    user.password = password;
    user.tokenVersion += 1;
    user.verificationToken = "";
    user.verificationTokenExpires = -1;

    // Invalidate all sessions
    user.sessions = [];
    user.validTokens = [];

    await user.save();

    return NextResponse.json({
      status: "success",
      message: "Password reset successful. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Password reset error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
