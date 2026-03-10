import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { requireAuth } from "@/lib/auth";

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Current and new password are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { status: "failed", errorMessage: "New password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // Get user with password field
    const userWithPassword = await User.findById(user._id).select("+password");

    if (!userWithPassword) {
      return NextResponse.json(
        { status: "failed", errorMessage: "User not found" },
        { status: 404 }
      );
    }

    const isMatch = await bcrypt.compare(currentPassword, userWithPassword.password);
    if (!isMatch) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Current password is incorrect" },
        { status: 400 }
      );
    }

    userWithPassword.password = newPassword;
    await userWithPassword.save();

    return NextResponse.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
