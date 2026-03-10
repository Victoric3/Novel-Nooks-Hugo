import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Email is required" },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { status: "failed", errorMessage: "User not found" },
        { status: 400 }
      );
    }

    const verificationToken = user.createToken();
    await user.save();

    try {
      await sendVerificationEmail(email, verificationToken);
    } catch (emailError) {
      console.error("[Resend] Failed to send verification email:", (emailError as Error).message);
      return NextResponse.json(
        { status: "failed", errorMessage: "Failed to send verification email. Please try again later." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: "success",
      message: "Verification email sent. Please check your inbox.",
    });
  } catch (error) {
    console.error("Resend token error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
