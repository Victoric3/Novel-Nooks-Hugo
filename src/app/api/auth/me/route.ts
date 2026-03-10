import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { validateSessionAndBonus } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const user = await validateSessionAndBonus(req);
    if (!user) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Not authenticated" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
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
        interests: user.interests,
        readListLength: user.readListLength,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
