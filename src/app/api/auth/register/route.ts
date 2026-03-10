import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { registerSchema } from "@/lib/validations";
import { sendVerificationEmail } from "@/lib/email";
import { SIGNUP_VOUCHER_BONUS } from "@/utils/constants";

function generateUsername(): string {
  const adjectives = ["Happy", "Brave", "Clever", "Swift", "Bold", "Calm"];
  const nouns = ["Reader", "Writer", "Dreamer", "Scholar", "Seeker", "Muse"];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${adj}${noun}${num}`;
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { firstname, lastname, email, password, username } = parsed.data;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Email already registered" },
        { status: 400 }
      );
    }

    // Check username uniqueness
    let finalUsername = username;
    const usernameExists = await User.findOne({ username });
    if (usernameExists) {
      finalUsername = generateUsername();
    }

    const newUser = await User.create({
      firstname,
      lastname,
      email,
      password,
      username: finalUsername,
      ipAddress: [],
      deviceInfo: [],
      anonymousId: crypto.randomBytes(16).toString("hex"),
      isAnonymous: false,
      temporary: false,
      emailStatus: "pending",
      vouchers: SIGNUP_VOUCHER_BONUS,
    });

    const verificationToken = newUser.createToken();
    await newUser.save();

    let emailSent = false;
    try {
      await sendVerificationEmail(email, verificationToken);
      emailSent = true;
      console.log(`[Register] Verification email sent to ${email}`);
    } catch (emailError) {
      console.error("[Register] Failed to send verification email:", (emailError as Error).message, (emailError as Error).stack);
    }

    return NextResponse.json(
      {
        status: "success",
        message: emailSent
          ? "Registration successful. Please check your email to verify your account."
          : "Account created. We had trouble sending the verification email — please use 'Resend Code' on the verification page.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
