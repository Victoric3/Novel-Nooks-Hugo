import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { forgotPasswordSchema } from "@/lib/validations";
import { sendResetPasswordEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email: parsed.data.email });
    if (!user) {
      return NextResponse.json(
        { status: "failed", errorMessage: "There is no user with this email" },
        { status: 400 }
      );
    }

    const resetToken = user.createToken();
    await user.save();

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`;
    await sendResetPasswordEmail(user.email, resetUrl);

    return NextResponse.json({
      status: "success",
      message: "Password reset email sent. Please check your inbox.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
